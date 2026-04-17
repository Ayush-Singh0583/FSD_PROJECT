const express = require('express');
const JudgingScore = require('../models/JudgingScore');
const Submission = require('../models/Submission');
const Event = require('../models/Event');
const { auth, requireRoles } = require('../middleware/auth');

const router = express.Router();

async function aggregateSubmissionScores(submissionId) {
  const scores = await JudgingScore.find({ submission: submissionId });
  if (!scores.length) return;
  const avg = scores.reduce((s, j) => s + j.totalScore, 0) / scores.length;
  await Submission.findByIdAndUpdate(submissionId, { totalScore: Math.round(avg * 100) / 100 });
}

router.post('/scores', auth(true), requireRoles('admin', 'organizer', 'judge'), async (req, res) => {
  try {
    const { submission: submissionId, criteriaScores, totalScore, comments } = req.body;
    if (!submissionId || totalScore == null) {
      return res.status(400).json({ message: 'submission and totalScore required' });
    }
    const submission = await Submission.findById(submissionId).populate('event');
    if (!submission) return res.status(404).json({ message: 'Submission not found' });

    const doc = await JudgingScore.findOneAndUpdate(
      { submission: submissionId, judge: req.userId },
      {
        submission: submissionId,
        judge: req.userId,
        criteriaScores: criteriaScores || [],
        totalScore,
        comments: comments || '',
      },
      { upsert: true, new: true, runValidators: true }
    );

    await aggregateSubmissionScores(submissionId);

    res.status(201).json({ judgingScore: doc });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/scores', auth(true), async (req, res) => {
  try {
    const { event, submission } = req.query;
    const q = {};
    if (submission) q.submission = submission;
    let scores = await JudgingScore.find(q).populate('judge', 'name email').populate({
      path: 'submission',
      populate: { path: 'team', select: 'name' },
    });

    if (event) {
      scores = scores.filter((s) => s.submission && String(s.submission.event) === String(event));
    }

    if (req.user.role === 'judge') {
      scores = scores.filter((s) => String(s.judge._id) === String(req.userId));
    }

    res.json({ scores });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/publish-winners/:eventId', auth(true), requireRoles('admin', 'organizer'), async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const submissions = await Submission.find({ event: event._id }).sort({ totalScore: -1 });
    let rank = 1;
    for (const sub of submissions) {
      await Submission.findByIdAndUpdate(sub._id, { rank, status: 'shortlisted' });
      rank += 1;
    }
    await Event.findByIdAndUpdate(event._id, { winnersPublished: true });
    const ranked = await Submission.find({ event: event._id }).populate('team', 'name').sort({ rank: 1 });
    res.json({ submissions: ranked });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
