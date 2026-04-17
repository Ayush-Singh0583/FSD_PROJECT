const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    subEvent: { type: mongoose.Schema.Types.ObjectId, ref: 'SubEvent', default: null },
    sessionId: { type: String, default: null },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    participant: { type: mongoose.Schema.Types.ObjectId, ref: 'Participant', default: null },
    present: { type: Boolean, default: true },
    markedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    notes: { type: String, default: '' },
    markedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

attendanceSchema.index({ event: 1, user: 1, sessionId: 1 });

module.exports = mongoose.model('Attendance', attendanceSchema);
