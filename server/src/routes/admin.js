const express = require('express');
const User = require('../models/User');
const Event = require('../models/Event');
const SubEvent = require('../models/SubEvent');
const Participant = require('../models/Participant');
const Submission = require('../models/Submission');
const Team = require('../models/Team');
const Attendance = require('../models/Attendance');
const Feedback = require('../models/Feedback');
const Announcement = require('../models/Announcement');
const VolunteerAssignment = require('../models/VolunteerAssignment');
const { auth, requireRoles } = require('../middleware/auth');

const router = express.Router();

// All admin routes require authentication + admin role
router.use(auth(true), requireRoles('admin'));

// ─── System overview ───────────────────────────────────────────────
router.get('/overview', async (req, res) => {
  try {
    const [
      totalUsers,
      totalEvents,
      totalSubEvents,
      totalParticipants,
      totalSubmissions,
      totalTeams,
      totalFeedback,
      totalAnnouncements,
      totalVolAssignments,
    ] = await Promise.all([
      User.countDocuments(),
      Event.countDocuments(),
      SubEvent.countDocuments(),
      Participant.countDocuments(),
      Submission.countDocuments(),
      Team.countDocuments(),
      Feedback.countDocuments(),
      Announcement.countDocuments(),
      VolunteerAssignment.countDocuments(),
    ]);

    // Role breakdown
    const roleCounts = await User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]);
    const roleBreakdown = {};
    roleCounts.forEach((r) => {
      roleBreakdown[r._id] = r.count;
    });

    // Attendance stats
    const presentCount = await Attendance.countDocuments({ present: true });
    const absentCount = await Attendance.countDocuments({ present: false });

    res.json({
      overview: {
        totalUsers,
        totalEvents,
        totalSubEvents,
        totalParticipants,
        totalSubmissions,
        totalTeams,
        totalFeedback,
        totalAnnouncements,
        totalVolAssignments,
        roleBreakdown,
        attendancePresent: presentCount,
        attendanceAbsent: absentCount,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Users (all, no passwords) ─────────────────────────────────────
router.get('/users', async (req, res) => {
  try {
    const { role, search } = req.query;
    const q = {};
    if (role) q.role = role;
    if (search) {
      q.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { organization: { $regex: search, $options: 'i' } },
      ];
    }
    const users = await User.find(q)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(1000);
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Get single user details ───────────────────────────────────────
router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Get user's participation + submissions
    const participations = await Participant.find({ user: req.params.id })
      .populate('event', 'title startDate category status')
      .sort({ createdAt: -1 });
    const teams = await Team.find({
      $or: [{ leader: req.params.id }, { members: req.params.id }],
    })
      .populate('event', 'title')
      .populate('leader', 'name')
      .populate('members', 'name');
    const submissions = await Submission.find({ team: { $in: teams.map((t) => t._id) } })
      .populate('team', 'name')
      .populate('event', 'title');
    const feedbackGiven = await Feedback.find({ user: req.params.id })
      .populate('event', 'title')
      .sort({ createdAt: -1 });
    const volunteerAssignments = await VolunteerAssignment.find({ volunteer: req.params.id })
      .populate('event', 'title')
      .sort({ createdAt: -1 });

    res.json({
      user,
      participations,
      teams,
      submissions,
      feedbackGiven,
      volunteerAssignments,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Update user role ──────────────────────────────────────────────
router.put('/users/:id/role', async (req, res) => {
  try {
    const { role } = req.body;
    const allowed = ['admin', 'organizer', 'participant', 'judge', 'volunteer'];
    if (!allowed.includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }
    // Prevent admin from changing their own role (safety)
    if (String(req.params.id) === String(req.userId)) {
      return res.status(400).json({ message: 'Cannot change your own role via admin panel' });
    }
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Update user profile (admin can edit name, org, phone) ─────────
router.put('/users/:id', async (req, res) => {
  try {
    const { name, organization, phone, role } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (organization !== undefined) updates.organization = organization;
    if (phone !== undefined) updates.phone = phone;
    if (role !== undefined) {
      const allowed = ['admin', 'organizer', 'participant', 'judge', 'volunteer'];
      if (!allowed.includes(role)) {
        return res.status(400).json({ message: 'Invalid role' });
      }
      if (String(req.params.id) === String(req.userId)) {
        return res.status(400).json({ message: 'Cannot change your own role' });
      }
      updates.role = role;
    }
    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
    }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Delete user ───────────────────────────────────────────────────
router.delete('/users/:id', async (req, res) => {
  try {
    // Prevent admin from deleting themselves
    if (String(req.params.id) === String(req.userId)) {
      return res.status(400).json({ message: 'Cannot delete yourself' });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Clean up related data
    await Participant.deleteMany({ user: req.params.id });
    await Attendance.deleteMany({ user: req.params.id });
    await Feedback.deleteMany({ user: req.params.id });
    await VolunteerAssignment.deleteMany({ volunteer: req.params.id });

    res.json({ message: 'User and related data deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── All events (including drafts) ─────────────────────────────────
router.get('/events', async (req, res) => {
  try {
    const events = await Event.find()
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });
    res.json({ events });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── All feedback (non-anonymous view) ─────────────────────────────
router.get('/feedback', async (req, res) => {
  try {
    const feedback = await Feedback.find()
      .populate('user', 'name email')
      .populate('event', 'title')
      .sort({ createdAt: -1 });
    res.json({ feedback });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
