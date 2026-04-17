const mongoose = require('mongoose');

const REG_STATUSES = ['pending', 'approved', 'rejected', 'checked_in', 'withdrawn'];

const participantSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    subEvent: { type: mongoose.Schema.Types.ObjectId, ref: 'SubEvent', default: null },
    team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', default: null },
    registrationStatus: { type: String, enum: REG_STATUSES, default: 'pending' },
    category: { type: String, default: '' },
    groupLabel: { type: String, default: '' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

participantSchema.index({ user: 1, event: 1, subEvent: 1 }, { unique: true });

module.exports = mongoose.model('Participant', participantSchema);
module.exports.REG_STATUSES = REG_STATUSES;
