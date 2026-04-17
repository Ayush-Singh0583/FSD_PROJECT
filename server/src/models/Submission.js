const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema(
  {
    team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    githubUrl: { type: String, default: '' },
    demoUrl: { type: String, default: '' },
    files: [
      {
        originalName: String,
        storedName: String,
        mimeType: String,
        size: Number,
      },
    ],
    status: { type: String, enum: ['draft', 'submitted', 'under_review', 'shortlisted'], default: 'submitted' },
    rank: { type: Number },
    totalScore: { type: Number },
  },
  { timestamps: true }
);

submissionSchema.index({ event: 1, team: 1 }, { unique: true });

module.exports = mongoose.model('Submission', submissionSchema);
