const express = require('express');
const Event = require('../models/Event');
const SubEvent = require('../models/SubEvent');
const { auth, requireRoles } = require('../middleware/auth');

const router = express.Router();

const staff = ['admin', 'organizer'];

router.use(auth(false));

router.post('/', auth(true), requireRoles(...staff), async (req, res) => {
  try {
    const body = { ...req.body, createdBy: req.userId };
    if (!body.title || !body.category || !body.startDate || !body.endDate) {
      return res.status(400).json({ message: 'title, category, startDate, endDate are required' });
    }
    const event = await Event.create(body);
    res.status(201).json({ event });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const { status, category, parentOnly } = req.query;
    const q = {};
    const canSeeAll = req.user && staff.includes(req.user.role);
    if (!canSeeAll) q.status = 'published';
    else if (status) q.status = status;
    if (category) q.category = category;
    if (parentOnly === 'true') q.parentEvent = null;
    const events = await Event.find(q)
      .populate('createdBy', 'name email')
      .populate('parentEvent', 'title')
      .sort({ startDate: 1 });
    res.json({ events });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('coordinators.user', 'name email')
      .populate('parentEvent', 'title');
    if (!event) return res.status(404).json({ message: 'Event not found' });
    const canSeeAll = req.user && staff.includes(req.user.role);
    if (!canSeeAll && event.status !== 'published') {
      return res.status(404).json({ message: 'Event not found' });
    }
    const subEvents = await SubEvent.find({ parentEvent: event._id }).sort({ startDate: 1 });
    res.json({ event, subEvents });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', auth(true), requireRoles(...staff), async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json({ event });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', auth(true), requireRoles('admin', 'organizer'), async (req, res) => {
  try {
    await SubEvent.deleteMany({ parentEvent: req.params.id });
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json({ message: 'Event removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
