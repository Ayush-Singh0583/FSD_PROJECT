const express = require('express');
const VolunteerAssignment = require('../models/VolunteerAssignment');
const { auth, requireRoles } = require('../middleware/auth');

const router = express.Router();

router.post('/assignments', auth(true), requireRoles('admin', 'organizer'), async (req, res) => {
  try {
    const { event, subEvent, volunteer, title, responsibilities, status } = req.body;
    if (!event || !volunteer || !title) return res.status(400).json({ message: 'event, volunteer, title required' });
    const doc = await VolunteerAssignment.create({
      event,
      subEvent: subEvent || null,
      volunteer,
      title,
      responsibilities: responsibilities || [],
      status: status || 'assigned',
      assignedBy: req.userId,
    });
    const populated = await VolunteerAssignment.findById(doc._id)
      .populate('volunteer', 'name email')
      .populate('assignedBy', 'name');
    res.status(201).json({ assignment: populated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/assignments', auth(true), async (req, res) => {
  try {
    const { event } = req.query;
    const q = {};
    if (event) q.event = event;
    if (req.user.role === 'volunteer') q.volunteer = req.userId;
    const assignments = await VolunteerAssignment.find(q)
      .populate('volunteer', 'name email')
      .populate('event', 'title')
      .populate('subEvent', 'title')
      .sort({ createdAt: -1 });
    res.json({ assignments });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/assignments/:id', auth(true), requireRoles('admin', 'organizer', 'volunteer'), async (req, res) => {
  try {
    const existing = await VolunteerAssignment.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Not found' });
    if (req.user.role === 'volunteer' && String(existing.volunteer) !== String(req.userId)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    const assignment = await VolunteerAssignment.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate(
      'volunteer',
      'name email'
    );
    res.json({ assignment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
