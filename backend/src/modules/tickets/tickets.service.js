const Ticket = require('../../models/Ticket');
const TicketShare = require('../../models/TicketShare');
const Comment = require('../../models/Comment');

async function listTickets(orgId, filters = {}) {
  const query = { orgId };
  if (filters.status) query.status = filters.status;
  if (filters.priority) query.priority = filters.priority;
  if (filters.assigneeId) query.assigneeId = filters.assigneeId;

  return Ticket.find(query)
    .populate('assigneeId', 'email displayName')
    .populate('createdById', 'email displayName')
    .sort({ createdAt: -1 });
}

async function getTicketById(ticketId, orgId) {
  return Ticket.findOne({ _id: ticketId, orgId })
    .populate('assigneeId', 'email displayName')
    .populate('createdById', 'email displayName');
}

async function getSharedTickets(userId) {
  const shares = await TicketShare.find({ sharedWithUserId: userId }).populate('ticketId');
  return shares.map(share => share.ticketId);
}

async function checkSharedTicket(ticketId, userId) {
    const share = await TicketShare.findOne({ ticketId, sharedWithUserId: userId }).populate('ticketId');
    return share ? share.ticketId : null;
}

async function createTicket(orgId, createdById, data) {
  return Ticket.create({ ...data, orgId, createdById });
}

async function updateTicket(ticketId, orgId, updates) {
  return Ticket.findOneAndUpdate({ _id: ticketId, orgId }, updates, { new: true });
}

async function deleteTicket(ticketId, orgId) {
  return Ticket.findOneAndDelete({ _id: ticketId, orgId });
}

async function listComments(ticketId, orgId, userId) {
  const ticket = await getTicketById(ticketId, orgId);
  if (!ticket) {
    const shared = await checkSharedTicket(ticketId, userId);
    if (!shared) {
      throw new Error('Ticket not found');
    }
  }
  return Comment.find({ ticketId }).populate('authorId', 'email displayName').sort({ createdAt: 1 });
}

async function addComment(ticketId, orgId, createdById, content, isInternal = false) {
  let ticket = await getTicketById(ticketId, orgId);
  let commentOrgId = orgId;

  if (!ticket) {
    const share = await TicketShare.findOne({ ticketId, sharedWithUserId: createdById }).populate('ticketId');
    if (!share || !share.ticketId) {
      throw new Error('Ticket not found');
    }
    ticket = share.ticketId;
    commentOrgId = share.sharedWithOrgId;
  }

  return Comment.create({
    ticketId,
    orgId: commentOrgId,
    authorId: createdById,
    body: content,
  });
}

async function shareTicket(ticketId, orgId, sharedByUserId, { userId, targetOrgId }) {
  const ticket = await getTicketById(ticketId, orgId);
  if (!ticket) {
    throw new Error('Ticket not found');
  }

  const existing = await TicketShare.findOne({ ticketId, sharedWithUserId: userId });
  if (existing) {
    return existing;
  }

  return TicketShare.create({
    ticketId,
    sharedWithUserId: userId,
    sharedWithOrgId: targetOrgId,
    sharedByUserId,
  });
}

async function addAttachment(ticketId, orgId, fileMeta) {
  const ticket = await getTicketById(ticketId, orgId);
  if (!ticket) {
    throw new Error('Ticket not found');
  }
  ticket.attachments.push(fileMeta);
  await ticket.save();
  return ticket;
}

module.exports = {
  listTickets,
  getTicketById,
  getSharedTickets,
  checkSharedTicket,
  createTicket,
  updateTicket,
  deleteTicket,
  addComment,
  listComments,
  shareTicket,
  addAttachment,
};
