const express = require('express');
const User = require('../models/User');
const { auth, requireRoles } = require('../middleware/auth');

const router = express.Router();

router.put('/me', auth(true), async (req, res) => {
  try {
    const { name, organization, phone, avatarUrl } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (organization !== undefined) updates.organization = organization;
    if (phone !== undefined) updates.phone = phone;
    if (avatarUrl !== undefined) updates.avatarUrl = avatarUrl;
    const user = await User.findByIdAndUpdate(req.userId, updates, { new: true }).select('-password');
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id/role', auth(true), requireRoles('admin'), async (req, res) => {
  try {
    const { role } = req.body;
    const allowed = ['admin', 'organizer', 'participant', 'judge', 'volunteer'];
    if (!allowed.includes(role)) return res.status(400).json({ message: 'Invalid role' });
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/', auth(true), requireRoles('admin', 'organizer'), async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ name: 1 }).limit(500);
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
