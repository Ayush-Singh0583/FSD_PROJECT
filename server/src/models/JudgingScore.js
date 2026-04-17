const mongoose = require('mongoose');

const judgingScoreSchema = new mongoose.Schema(
  {
    submission: { type: mongoose.Schema.Types.ObjectId, ref: 'Submission', required: true },
    judge: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    criteriaScores: [
      {
        name: { type: String, required: true },
        score: { type: Number, required: true },
        maxScore: { type: Number, default: 10 },
      },
    ],
    totalScore: { type: Number, required: true },
    comments: { type: String, default: '' },
  },
  { timestamps: true }
);

judgingScoreSchema.index({ submission: 1, judge: 1 }, { unique: true });

module.exports = mongoose.model('JudgingScore', judgingScoreSchema);
