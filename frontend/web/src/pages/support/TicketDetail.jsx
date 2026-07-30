import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, Trash2, Share2 } from 'lucide-react';
import { Button, Input, Badge, Modal, useAuth } from '@shared-ui';
import { ticketsApi } from '../../api/ticketsApi';

export const TicketDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { orgRole } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareUserId, setShareUserId] = useState('');
  const [shareOrgId, setShareOrgId] = useState('');

  const isGuest = orgRole === 'CROSS_ORG_GUEST';

  useEffect(() => {
    load();
  }, [id]);

  const load = async () => {
    try {
      setIsLoading(true);
      const [t, c] = await Promise.all([ticketsApi.getTicket(id), ticketsApi.getComments(id)]);
      setTicket(t);
      setComments(c);
    } catch {
      setTicket(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (e) => {
    const status = e.target.value;
    setTicket((prev) => ({ ...prev, status }));
    await ticketsApi.updateTicket(id, { status });
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    await ticketsApi.addComment(id, newComment);
    setNewComment('');
    const c = await ticketsApi.getComments(id);
    setComments(c);
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this ticket?')) return;
    await ticketsApi.deleteTicket(id);
    navigate('/support/tickets');
  };

  const handleShare = async () => {
    if (!shareUserId || !shareOrgId) return;
    await ticketsApi.shareTicket(id, shareUserId, shareOrgId);
    setShareOpen(false);
    setShareUserId('');
    setShareOrgId('');
  };

  if (isLoading) return <div className="text-center py-12 text-slate-500">Loading...</div>;
  if (!ticket) return <div className="text-center py-12 text-red-600">Ticket not found</div>;

  return (
    <div className="max-w-4xl space-y-6">
      <button onClick={() => navigate(isGuest ? '/support/shared' : '/support/tickets')} className="flex items-center text-sm text-slate-500 hover:text-blue-700">
        <ArrowLeft className="h-4 w-4 mr-1" /> Back
      </button>

      <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl font-bold text-slate-800">{ticket.title}</h1>
            <p className="text-sm text-slate-500 mt-1">Created {new Date(ticket.createdAt).toLocaleString()}</p>
          </div>
          <div className="flex gap-2">
            <Badge variant={ticket.status}>{ticket.status}</Badge>
            <Badge variant={ticket.priority}>{ticket.priority}</Badge>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-6">
          <div className="sm:col-span-2 space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-2">Description</h3>
              <p className="text-slate-600 bg-slate-50 border border-slate-100 rounded-md p-4 whitespace-pre-wrap">{ticket.description}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-3">Comments</h3>
              <div className="space-y-3 mb-4">
                {comments.map((c) => (
                  <div key={c._id} className="border border-slate-100 rounded-md p-3 bg-slate-50">
                    <div className="flex justify-between text-xs text-slate-500 mb-1">
                      <span className="font-medium text-blue-700">{c.authorId?.displayName || 'User'}</span>
                      <span>{new Date(c.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="text-sm text-slate-700">{c.body}</p>
                  </div>
                ))}
              </div>
              <form onSubmit={handleComment} className="flex gap-2">
                <Input className="flex-1" placeholder="Add a comment..." value={newComment} onChange={(e) => setNewComment(e.target.value)} />
                <Button type="submit"><Send className="h-4 w-4" /></Button>
              </form>
            </div>
          </div>

          {!isGuest && (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1.5 block">Status</label>
                <select value={ticket.status} onChange={handleStatusChange} className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm">
                  <option value="open">Open</option>
                  <option value="in-progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
              <Button variant="secondary" className="w-full" onClick={() => setShareOpen(true)}>
                <Share2 className="inline h-4 w-4 mr-1" /> Share
              </Button>
              <Button variant="danger" className="w-full" onClick={handleDelete}>
                <Trash2 className="inline h-4 w-4 mr-1" /> Delete
              </Button>
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={shareOpen} onClose={() => setShareOpen(false)} title="Share Ticket">
        <p className="text-sm text-slate-500 mb-4">Share with a user in a connected organization.</p>
        <div className="space-y-3">
          <Input label="User ID" value={shareUserId} onChange={(e) => setShareUserId(e.target.value)} placeholder="MongoDB user ID" />
          <Input label="Target Org ID" value={shareOrgId} onChange={(e) => setShareOrgId(e.target.value)} placeholder="MongoDB org ID" />
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="ghost" onClick={() => setShareOpen(false)}>Cancel</Button>
          <Button onClick={handleShare}>Share</Button>
        </div>
      </Modal>
    </div>
  );
};
