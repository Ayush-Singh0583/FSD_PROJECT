require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const { connectDatabase } = require('./config/database');

const authRoutes = require('./routes/auth');
const usersRoutes = require('./routes/users');
const eventsRoutes = require('./routes/events');
const subEventsRoutes = require('./routes/subEvents');
const participantsRoutes = require('./routes/participants');
const teamsRoutes = require('./routes/teams');
const submissionsRoutes = require('./routes/submissions');
const judgingRoutes = require('./routes/judging');
const attendanceRoutes = require('./routes/attendance');
const feedbackRoutes = require('./routes/feedback');
const announcementsRoutes = require('./routes/announcements');
const volunteersRoutes = require('./routes/volunteers');
const dashboardRoutes = require('./routes/dashboard');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

const uploadDir = path.join(__dirname, '../uploads');
app.use('/uploads', express.static(uploadDir));

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'EventSphere API' }));

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/sub-events', subEventsRoutes);
app.use('/api/participants', participantsRoutes);
app.use('/api/teams', teamsRoutes);
app.use('/api/submissions', submissionsRoutes);
app.use('/api/judging', judgingRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/announcements', announcementsRoutes);
app.use('/api/volunteers', volunteersRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/admin', adminRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

connectDatabase()
  .then(() => {
    app.listen(PORT, () => console.log(`EventSphere API listening on port ${PORT}`));
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
