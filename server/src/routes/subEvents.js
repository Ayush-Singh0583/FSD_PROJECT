const express = require('express');
const SubEvent = require('../models/SubEvent');
const Event = require('../models/Event');
const { auth, requireRoles } = require('../middleware/auth');

const router = express.Router();
const staff = ['admin', 'organizer'];

router.use(auth(false));

router.post('/', auth(true), requireRoles(...staff), async (req, res) => {
  try {
    const { parentEvent, ...rest } = req.body;
    if (!parentEvent || !rest.title || !rest.category || !rest.startDate || !rest.endDate) {
      return res.status(400).json({ message: 'parentEvent, title, category, startDate, endDate required' });
    }
    const parent = await Event.findById(parentEvent);
    if (!parent) return res.status(404).json({ message: 'Parent event not found' });
    const sub = await SubEvent.create({ ...rest, parentEvent, createdBy: req.userId });
    res.status(201).json({ subEvent: sub });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const { parentEvent } = req.query;
    const q = parentEvent ? { parentEvent } : {};
    const canSeeAll = req.user && staff.includes(req.user.role);
    if (!canSeeAll) q.status = 'published';
    const subEvents = await SubEvent.find(q).populate('createdBy', 'name email').sort({ startDate: 1 });
    res.json({ subEvents });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', auth(true), requireRoles(...staff), async (req, res) => {
  try {
    const subEvent = await SubEvent.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!subEvent) return res.status(404).json({ message: 'Sub-event not found' });
    res.json({ subEvent });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', auth(true), requireRoles(...staff), async (req, res) => {
  try {
    const subEvent = await SubEvent.findByIdAndDelete(req.params.id);
    if (!subEvent) return res.status(404).json({ message: 'Sub-event not found' });
    res.json({ message: 'Sub-event removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
