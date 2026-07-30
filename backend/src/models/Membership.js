const mongoose = require('mongoose');
const { Schema } = mongoose;

const MembershipSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  orgId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
  orgRole: {
    type: String,
    enum: ['ORG_ADMIN', 'SUPPORT_AGENT', 'REVIEWER_APPROVER', 'CROSS_ORG_GUEST', 'PLATFORM_SUPER_ADMIN'],
    required: true,
  },
  createdAt: { type: Date, default: Date.now },
});

MembershipSchema.index({ userId: 1, orgId: 1 }, { unique: true });

module.exports = mongoose.model('Membership', MembershipSchema);
