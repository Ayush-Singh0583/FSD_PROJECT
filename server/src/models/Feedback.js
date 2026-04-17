const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    subEvent: { type: mongoose.Schema.Types.ObjectId, ref: 'SubEvent', default: null },
    sessionId: { type: String, default: null },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ratings: {
      overall: { type: Number, min: 1, max: 5 },
      content: { type: Number, min: 1, max: 5 },
      organization: { type: Number, min: 1, max: 5 },
    },
    comment: { type: String, default: '' },
    anonymous: { type: Boolean, default: false },
  },
  { timestamps: true }
);

feedbackSchema.index({ event: 1, user: 1, sessionId: 1 });

module.exports = mongoose.model('Feedback', feedbackSchema);
