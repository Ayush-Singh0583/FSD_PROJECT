const mongoose = require('mongoose');

const CATEGORIES = ['hackathon', 'workshop', 'seminar', 'fest_event', 'conference', 'technical_competition'];
const STATUSES = ['draft', 'published', 'postponed', 'archived', 'cancelled'];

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

const eventSchema = new mongoose.Schema(
  {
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
    parentEvent: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', default: null },
    agenda: [agendaSessionSchema],
    judgingCriteria: [
      {
        name: { type: String, required: true },
        maxScore: { type: Number, default: 10 },
        weight: { type: Number, default: 1 },
      },
    ],
    winnersPublished: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

eventSchema.index({ parentEvent: 1 });
eventSchema.index({ startDate: 1, status: 1 });

module.exports = mongoose.model('Event', eventSchema);
module.exports.CATEGORIES = CATEGORIES;
module.exports.STATUSES = STATUSES;
