const mongoose = require('mongoose');
const { Schema } = mongoose;

const PRVersionSchema = new Schema({
  prId: { type: Schema.Types.ObjectId, ref: 'PullRequest', required: true, index: true },
  versionNum: { type: Number, required: true },
  title: { type: String },
  description: { type: String },
  diff: { type: Schema.Types.Mixed, default: {} },
  createdAt: { type: Date, default: Date.now },
});

PRVersionSchema.index({ prId: 1, versionNum: 1 }, { unique: true });

module.exports = mongoose.model('PRVersion', PRVersionSchema);
