const express = require('express');
const Submission = require('../models/Submission');
const Team = require('../models/Team');
const { upload } = require('../utils/multer');
const { auth, requireRoles } = require('../middleware/auth');

const router = express.Router();

router.post('/', auth(true), upload.array('files', 5), async (req, res) => {
  try {
    const { team, event, title, description, githubUrl, demoUrl, status } = req.body;
    if (!team || !event || !title) return res.status(400).json({ message: 'team, event, title required' });
    const teamDoc = await Team.findById(team);
    if (!teamDoc) return res.status(404).json({ message: 'Team not found' });
    const isMember =
      String(teamDoc.leader) === String(req.userId) || teamDoc.members.some((m) => String(m) === String(req.userId));
    const isStaff = ['admin', 'organizer'].includes(req.user.role);
    if (!isMember && !isStaff) return res.status(403).json({ message: 'Only team members can submit' });

    const files = (req.files || []).map((f) => ({
      originalName: f.originalname,
      storedName: f.filename,
      mimeType: f.mimetype,
      size: f.size,
    }));

    const submission = await Submission.create({
      team,
      event,
      title,
      description: description || '',
      githubUrl: githubUrl || '',
      demoUrl: demoUrl || '',
      files,
      status: status || 'submitted',
    });
    const populated = await Submission.findById(submission._id).populate('team', 'name').populate('event', 'title');
    res.status(201).json({ submission: populated });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Submission already exists for this team' });
    res.status(500).json({ message: err.message });
  }
});

router.get('/', auth(true), async (req, res) => {
  try {
    const { event, team } = req.query;
    const q = {};
    if (event) q.event = event;
    if (team) q.team = team;
    let submissions = await Submission.find(q)
      .populate('team', 'name code leader members')
      .populate('event', 'title category')
      .sort({ updatedAt: -1 });

    if (req.user.role === 'participant') {
      const userTeams = await Team.find({ $or: [{ leader: req.userId }, { members: req.userId }] }).select('_id');
      const ids = userTeams.map((t) => String(t._id));
      submissions = submissions.filter((s) => ids.includes(String(s.team._id)));
    }

    res.json({ submissions });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', auth(true), requireRoles('admin', 'organizer', 'judge'), async (req, res) => {
  try {
    const submission = await Submission.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('team', 'name')
      .populate('event', 'title');
    if (!submission) return res.status(404).json({ message: 'Not found' });
    res.json({ submission });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
