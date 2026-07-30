const mongoose = require('mongoose');
const { Schema } = mongoose;

const FeatureFlagSchema = new Schema({
  orgId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
  key: { type: String, required: true, trim: true },
  enabled: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

FeatureFlagSchema.index({ orgId: 1, key: 1 }, { unique: true });

module.exports = mongoose.model('FeatureFlag', FeatureFlagSchema);
