const express = require('express');
const Feedback = require('../models/Feedback');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.post('/', auth(true), async (req, res) => {
  try {
    const { event, subEvent, sessionId, ratings, comment, anonymous } = req.body;
    if (!event) return res.status(400).json({ message: 'event required' });
    const fb = await Feedback.create({
      event,
      subEvent: subEvent || null,
      sessionId: sessionId || null,
      user: req.userId,
      ratings: ratings || {},
      comment: comment || '',
      anonymous: !!anonymous,
    });
    const safe = await Feedback.findById(fb._id).populate('event', 'title');
    let payload = safe.toObject();
    if (anonymous) {
      payload.user = undefined;
    }
    res.status(201).json({ feedback: payload });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/', auth(true), async (req, res) => {
  try {
    const { event } = req.query;
    const q = {};
    if (event) q.event = event;
    const isStaff = ['admin', 'organizer'].includes(req.user.role);
    if (!isStaff) {
      q.user = req.userId;
    }
    let items = await Feedback.find(q).populate('user', 'name email').sort({ createdAt: -1 });
    items = items.map((f) => {
      const o = f.toObject();
      if (o.anonymous) o.user = { name: 'Anonymous' };
      return o;
    });
    res.json({ feedback: items });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
