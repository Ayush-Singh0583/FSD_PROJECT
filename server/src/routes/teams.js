const express = require('express');
const Team = require('../models/Team');
const { auth, requireRoles } = require('../middleware/auth');

const router = express.Router();

router.post('/', auth(true), async (req, res) => {
  try {
    const { event, name, code, leader, members, category } = req.body;
    if (!event || !name) return res.status(400).json({ message: 'event and name required' });
    const leaderId = leader || req.userId;
    const team = await Team.create({
      event,
      name,
      code,
      leader: leaderId,
      members: members || [leaderId],
      category: category || '',
    });
    const populated = await Team.findById(team._id).populate('leader', 'name email').populate('members', 'name email');
    res.status(201).json({ team: populated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/', auth(true), async (req, res) => {
  try {
    const { event } = req.query;
    const q = event ? { event } : {};
    const teams = await Team.find(q).populate('leader', 'name email').populate('members', 'name email');
    res.json({ teams });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', auth(true), requireRoles('admin', 'organizer', 'participant'), async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ message: 'Team not found' });
    const isLeader = String(team.leader) === String(req.userId);
    const isStaff = ['admin', 'organizer'].includes(req.user.role);
    if (!isLeader && !isStaff) return res.status(403).json({ message: 'Forbidden' });
    Object.assign(team, req.body);
    await team.save();
    const populated = await Team.findById(team._id).populate('leader', 'name email').populate('members', 'name email');
    res.json({ team: populated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', auth(true), requireRoles('admin', 'organizer'), async (req, res) => {
  try {
    const t = await Team.findByIdAndDelete(req.params.id);
    if (!t) return res.status(404).json({ message: 'Team not found' });
    res.json({ message: 'Team removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
