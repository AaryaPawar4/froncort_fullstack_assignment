const mongoose = require('mongoose');
const { Schema } = mongoose;

const TicketShareSchema = new Schema({
  ticketId: { type: Schema.Types.ObjectId, ref: 'Ticket', required: true },
  sharedWithUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  sharedWithOrgId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
  sharedByUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now },
});

TicketShareSchema.index({ ticketId: 1, sharedWithUserId: 1 }, { unique: true });

module.exports = mongoose.model('TicketShare', TicketShareSchema);
