const mongoose = require('mongoose');

const volunteerAssignmentSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    subEvent: { type: mongoose.Schema.Types.ObjectId, ref: 'SubEvent', default: null },
    volunteer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    responsibilities: [{ type: String }],
    status: { type: String, enum: ['assigned', 'in_progress', 'completed'], default: 'assigned' },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

volunteerAssignmentSchema.index({ event: 1, volunteer: 1 });

module.exports = mongoose.model('VolunteerAssignment', volunteerAssignmentSchema);
