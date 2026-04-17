const mongoose = require('mongoose');
const { CATEGORIES, STATUSES } = require('./Event');

const agendaSessionSchema = new mongoose.Schema(
  {
    sessionTitle: { type: String, required: true },
    speaker: { type: String, default: '' },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    venue: { type: String, default: '' },
    description: { type: String, default: '' },
  },
  { _id: true }
);

const subEventSchema = new mongoose.Schema(
  {
    parentEvent: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    category: { type: String, enum: CATEGORIES, required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    venue: { type: String, default: '' },
    onlineLink: { type: String, default: '' },
    rules: { type: String, default: '' },
    coordinators: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        name: { type: String },
        email: { type: String },
      },
    ],
    status: { type: String, enum: STATUSES, default: 'draft' },
    agenda: [agendaSessionSchema],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

subEventSchema.index({ parentEvent: 1 });

module.exports = mongoose.model('SubEvent', subEventSchema);
