const express = require('express');
const Event = require('../models/Event');
const Participant = require('../models/Participant');
const Submission = require('../models/Submission');
const Attendance = require('../models/Attendance');
const Feedback = require('../models/Feedback');
const { auth, requireRoles } = require('../middleware/auth');

const router = express.Router();

router.get('/stats', auth(true), requireRoles('admin', 'organizer'), async (req, res) => {
  try {
    const { eventId } = req.query;
    const eventFilter = eventId ? { event: eventId } : {};

    const totalEvents = await Event.countDocuments(eventId ? { _id: eventId } : { parentEvent: null });
    const totalParticipants = await Participant.countDocuments(eventId ? { event: eventId } : {});
    const totalSubmissions = await Submission.countDocuments(eventId ? { event: eventId } : {});

    const attendQ = eventId ? { event: eventId } : {};
    const attended = await Attendance.countDocuments({ ...attendQ, present: true });
    const absent = await Attendance.countDocuments({ ...attendQ, present: false });
    const attendanceTotal = attended + absent;
    const attendancePct = attendanceTotal ? Math.round((attended / attendanceTotal) * 1000) / 10 : 0;

    const fb = await Feedback.find(eventId ? { event: eventId } : {});
    const rated = fb.filter((x) => x.ratings && typeof x.ratings.overall === 'number');
    const avgOverall = rated.length ? rated.reduce((s, x) => s + x.ratings.overall, 0) / rated.length : 0;

    res.json({
      stats: {
        totalEvents,
        totalParticipants,
        totalSubmissions,
        attendanceMarked: attendanceTotal,
        attendancePresent: attended,
        attendancePercentage: attendancePct,
        feedbackCount: fb.length,
        averageOverallRating: Math.round(avgOverall * 10) / 10,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
