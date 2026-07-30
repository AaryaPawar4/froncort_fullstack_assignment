const ticketsService = require('./tickets.service');
const auditService = require('../audit/audit.service');

async function listTickets(req, res, next) {
  try {
    const filters = req.query;
    const tickets = await ticketsService.listTickets(req.orgId, filters);
    res.json(tickets);
  } catch (error) {
    next(error);
  }
}

async function getSharedTickets(req, res, next) {
  try {
    const tickets = await ticketsService.getSharedTickets(req.user.userId);
    res.json(tickets);
  } catch (error) {
    next(error);
  }
}

async function getTicketById(req, res, next) {
  try {
    let ticket = await ticketsService.getTicketById(req.params.id, req.orgId);
    if (!ticket) {
      // Check if shared
      ticket = await ticketsService.checkSharedTicket(req.params.id, req.user.userId);
      if (!ticket) {
        return res.status(404).json({ error: 'Ticket not found' });
      }
    }
    res.json(ticket);
  } catch (error) {
    next(error);
  }
}

async function createTicket(req, res, next) {
  try {
    const ticket = await ticketsService.createTicket(req.orgId, req.user.userId, req.body);
    await auditService.writeAudit({
      orgId: req.orgId,
      actorUserId: req.user.userId,
      action: 'ticket.created',
      entityType: 'Ticket',
      entityId: ticket._id,
      metadata: req.body
    });
    res.status(201).json(ticket);
  } catch (error) {
    next(error);
  }
}

async function updateTicket(req, res, next) {
  try {
    const ticket = await ticketsService.updateTicket(req.params.id, req.orgId, req.body);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }
    await auditService.writeAudit({
      orgId: req.orgId,
      actorUserId: req.user.userId,
      action: 'ticket.updated',
      entityType: 'Ticket',
      entityId: ticket._id,
      metadata: req.body
    });
    res.json(ticket);
  } catch (error) {
    next(error);
  }
}

async function deleteTicket(req, res, next) {
  try {
    const ticket = await ticketsService.deleteTicket(req.params.id, req.orgId);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }
    await auditService.writeAudit({
      orgId: req.orgId,
      actorUserId: req.user.userId,
      action: 'ticket.deleted',
      entityType: 'Ticket',
      entityId: ticket._id,
      metadata: {}
    });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

async function addComment(req, res, next) {
  try {
    const { content, body, isInternal } = req.body;
    const commentContent = content || body;
    if (!commentContent) {
      return res.status(400).json({ error: 'Comment content is required' });
    }
    const comment = await ticketsService.addComment(
      req.params.id,
      req.orgId,
      req.user.userId,
      commentContent,
      isInternal
    );
    await comment.populate('authorId', 'email displayName');
    await auditService.writeAudit({
      orgId: req.orgId,
      actorUserId: req.user.userId,
      action: 'comment.added',
      entityType: 'Comment',
      entityId: comment._id,
      metadata: { ticketId: req.params.id },
    });
    res.status(201).json(comment);
  } catch (error) {
    if (error.message === 'Ticket not found') {
      res.status(404).json({ error: error.message });
    } else {
      next(error);
    }
  }
}

async function listComments(req, res, next) {
  try {
    const comments = await ticketsService.listComments(req.params.id, req.orgId, req.user.userId);
    res.json(comments);
  } catch (error) {
    if (error.message === 'Ticket not found') {
      res.status(404).json({ error: error.message });
    } else {
      next(error);
    }
  }
}

async function shareTicket(req, res, next) {
  try {
    const { userId, targetOrgId } = req.body;
    if (!userId || !targetOrgId) {
      return res.status(400).json({ error: 'userId and targetOrgId are required' });
    }
    const share = await ticketsService.shareTicket(
      req.params.id,
      req.orgId,
      req.user.userId,
      { userId, targetOrgId }
    );
    await auditService.writeAudit({
      orgId: req.orgId,
      actorUserId: req.user.userId,
      action: 'ticket.share',
      entityType: 'Ticket',
      entityId: req.params.id,
      metadata: { sharedWithUserId: userId, targetOrgId },
    });
    res.status(201).json(share);
  } catch (error) {
    if (error.message === 'Ticket not found') {
      res.status(404).json({ error: error.message });
    } else {
      next(error);
    }
  }
}

module.exports = {
  listTickets,
  getSharedTickets,
  getTicketById,
  createTicket,
  updateTicket,
  deleteTicket,
  addComment,
  listComments,
  shareTicket,
};
