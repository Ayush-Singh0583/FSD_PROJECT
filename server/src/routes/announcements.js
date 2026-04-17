const express = require('express');
const Announcement = require('../models/Announcement');
const { auth, requireRoles } = require('../middleware/auth');

const router = express.Router();

router.post('/', auth(true), requireRoles('admin', 'organizer', 'volunteer'), async (req, res) => {
  try {
    const { event, title, body, priority, notifyParticipants } = req.body;
    if (!event || !title || !body) return res.status(400).json({ message: 'event, title, body required' });
    const ann = await Announcement.create({
      event,
      title,
      body,
      priority: priority || 'normal',
      notifyParticipants: notifyParticipants !== false,
      createdBy: req.userId,
    });
    const populated = await Announcement.findById(ann._id).populate('createdBy', 'name');
    res.status(201).json({ announcement: populated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/', auth(true), async (req, res) => {
  try {
    const { event } = req.query;
    const q = event ? { event } : {};
    const announcements = await Announcement.find(q).populate('createdBy', 'name').sort({ createdAt: -1 });
    res.json({ announcements });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', auth(true), requireRoles('admin', 'organizer'), async (req, res) => {
  try {
    const a = await Announcement.findByIdAndDelete(req.params.id);
    if (!a) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
