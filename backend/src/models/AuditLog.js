const mongoose = require('mongoose');
const { Schema } = mongoose;

const AuditLogSchema = new Schema({
  orgId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
  actorUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true },
  entityType: { type: String, required: true },
  entityId: { type: Schema.Types.ObjectId },
  metadata: { type: Schema.Types.Mixed, default: {} },
  createdAt: { type: Date, default: Date.now },
});

// App-level append-only enforcement (belt & suspenders with DB-level role)
const blockModification = function (next) {
  const err = new Error('AuditLog is append-only: updates are not permitted');
  err.statusCode = 403;
  next(err);
};

AuditLogSchema.pre('updateOne', blockModification);
AuditLogSchema.pre('updateMany', blockModification);
AuditLogSchema.pre('findOneAndUpdate', blockModification);
AuditLogSchema.pre('findOneAndReplace', blockModification);
AuditLogSchema.pre('findOneAndDelete', blockModification);
AuditLogSchema.pre('deleteOne', blockModification);
AuditLogSchema.pre('deleteMany', blockModification);

// Also block instance-level save-as-update
AuditLogSchema.pre('save', function (next) {
  if (!this.isNew) {
    const err = new Error('AuditLog is append-only: updates are not permitted');
    err.statusCode = 403;
    return next(err);
  }
  next();
});

AuditLogSchema.index({ orgId: 1, createdAt: -1 });
AuditLogSchema.index({ actorUserId: 1, createdAt: -1 });
AuditLogSchema.index({ action: 1 });

module.exports = mongoose.model('AuditLog', AuditLogSchema);
