const mongoose = require('mongoose');
const { Schema } = mongoose;

const OrgConnectionSchema = new Schema({
  orgAId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
  orgBId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
  status: {
    type: String,
    enum: ['REQUESTED', 'APPROVED', 'REVOKED'],
    default: 'REQUESTED',
  },
  requestedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

OrgConnectionSchema.index({ orgAId: 1, orgBId: 1 }, { unique: true });

module.exports = mongoose.model('OrgConnection', OrgConnectionSchema);
