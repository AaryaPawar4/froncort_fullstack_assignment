const mongoose = require('mongoose');
const { Schema } = mongoose;

const ReviewerSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  decision: {
    type: String,
    enum: ['pending', 'approved', 'changes-requested'],
    default: 'pending',
  },
  reviewedAt: { type: Date, default: null },
}, { _id: false });

const PullRequestSchema = new Schema({
  orgId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  status: {
    type: String,
    enum: ['draft', 'in-review', 'approved', 'rejected', 'merged'],
    default: 'draft',
  },
  authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  requiredApprovals: { type: Number, default: 1, min: 1 },
  reviewers: [ReviewerSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('PullRequest', PullRequestSchema);
