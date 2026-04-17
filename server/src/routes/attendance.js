const express = require('express');
const Attendance = require('../models/Attendance');
const { auth, requireRoles } = require('../middleware/auth');

const router = express.Router();

router.post('/', auth(true), requireRoles('admin', 'organizer', 'volunteer'), async (req, res) => {
  try {
    const { event, subEvent, sessionId, user, participant, present, notes } = req.body;
    if (!event || !user) return res.status(400).json({ message: 'event and user required' });
    const doc = await Attendance.findOneAndUpdate(
      { event, user, sessionId: sessionId || null },
      {
        event,
        subEvent: subEvent || null,
        sessionId: sessionId || null,
        user,
        participant: participant || null,
        present: present !== false,
        markedBy: req.userId,
        notes: notes || '',
        markedAt: new Date(),
      },
      { upsert: true, new: true }
    )
      .populate('user', 'name email')
      .populate('markedBy', 'name');
    res.status(201).json({ attendance: doc });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/', auth(true), requireRoles('admin', 'organizer', 'volunteer', 'judge'), async (req, res) => {
  try {
    const { event, subEvent, sessionId } = req.query;
    const q = {};
    if (event) q.event = event;
    if (subEvent) q.subEvent = subEvent;
    if (sessionId) q.sessionId = sessionId;
    const rows = await Attendance.find(q).populate('user', 'name email').sort({ markedAt: -1 });
    res.json({ attendance: rows });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
