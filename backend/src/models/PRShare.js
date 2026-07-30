const mongoose = require('mongoose');
const { Schema } = mongoose;

const PRShareSchema = new Schema({
  prId: { type: Schema.Types.ObjectId, ref: 'PullRequest', required: true },
  sharedWithUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  sharedWithOrgId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
  sharedByUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now },
});

PRShareSchema.index({ prId: 1, sharedWithUserId: 1 }, { unique: true });

module.exports = mongoose.model('PRShare', PRShareSchema);
