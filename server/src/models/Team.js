const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    name: { type: String, required: true, trim: true },
    code: { type: String, trim: true },
    leader: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    category: { type: String, default: '' },
  },
  { timestamps: true }
);

teamSchema.index({ event: 1, name: 1 });

module.exports = mongoose.model('Team', teamSchema);
