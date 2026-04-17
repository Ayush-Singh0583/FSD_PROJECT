const express = require('express');
const Participant = require('../models/Participant');
const { auth, requireRoles } = require('../middleware/auth');

const router = express.Router();

router.post('/', auth(true), async (req, res) => {
  try {
    const { user, event, subEvent, team, registrationStatus, category, groupLabel, notes } = req.body;
    if (!event) return res.status(400).json({ message: 'event is required' });
    const uid = user || req.userId;
    const isStaff = ['admin', 'organizer', 'volunteer'].includes(req.user.role);
    if (String(uid) !== String(req.userId) && !isStaff) {
      return res.status(403).json({ message: 'Cannot register for another user' });
    }
    const doc = await Participant.create({
      user: uid,
      event,
      subEvent: subEvent || null,
      team: team || null,
      registrationStatus: registrationStatus || 'pending',
      category: category || '',
      groupLabel: groupLabel || '',
      notes: notes || '',
    });
    const populated = await Participant.findById(doc._id)
      .populate('user', 'name email role')
      .populate('event', 'title')
      .populate('subEvent', 'title');
    res.status(201).json({ participant: populated });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Already registered for this scope' });
    res.status(500).json({ message: err.message });
  }
});

router.get('/', auth(true), async (req, res) => {
  try {
    const { event, subEvent } = req.query;
    const q = {};
    if (event) q.event = event;
    if (subEvent) q.subEvent = subEvent;
    const isStaff = ['admin', 'organizer', 'volunteer', 'judge'].includes(req.user.role);
    if (!isStaff) q.user = req.userId;
    const participants = await Participant.find(q)
      .populate('user', 'name email role organization')
      .populate('event', 'title startDate')
      .populate('subEvent', 'title')
      .populate('team', 'name code')
      .sort({ createdAt: -1 });
    res.json({ participants });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', auth(true), requireRoles('admin', 'organizer', 'volunteer'), async (req, res) => {
  try {
    const participant = await Participant.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('user', 'name email')
      .populate('event', 'title')
      .populate('team', 'name');
    if (!participant) return res.status(404).json({ message: 'Participant not found' });
    res.json({ participant });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', auth(true), requireRoles('admin', 'organizer'), async (req, res) => {
  try {
    const p = await Participant.findByIdAndDelete(req.params.id);
    if (!p) return res.status(404).json({ message: 'Participant not found' });
    res.json({ message: 'Removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
