import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, Trash2, Share2, AlertCircle } from 'lucide-react';
import { Button, Input, Badge, Modal } from '@shared-ui';
import { ticketsApi } from '../api/ticketsApi';

export const TicketDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareUserId, setShareUserId] = useState('');

  useEffect(() => {
    fetchTicketAndComments();
  }, [id]);

  const fetchTicketAndComments = async () => {
    try {
      setIsLoading(true);
      const [ticketData, commentsData] = await Promise.all([
        ticketsApi.getTicket(id),
        ticketsApi.getComments(id),
      ]);
      setTicket(ticketData);
      setComments(commentsData);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    setTicket(prev => ({ ...prev, status: newStatus }));
    try {
      await ticketsApi.updateTicket(id, { status: newStatus });
    } catch (error) {
      console.error(error);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    
    try {
      const commentData = await ticketsApi.addComment(id, newComment);
      setComments(prev => [...prev, commentData]);
      setNewComment('');
    } catch (error) {
      console.error(error);
    }
  };

  if (isLoading) return <div className="p-8 text-center text-slate-400">Loading...</div>;
  if (!ticket) return <div className="p-8 text-center text-red-400">Ticket not found</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <button 
        onClick={() => navigate('/tickets')}
        className="flex items-center text-sm text-slate-400 hover:text-emerald-400 transition-colors"
      >
        <ArrowLeft className="h-4 w-4 mr-1" /> Back to tickets
      </button>

      <div className="glass-panel p-6 sm:p-8 rounded-2xl shadow-xl border border-slate-700/50 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 bg-gradient-to-b from-emerald-400 to-cyan-500 h-full" />
        
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-100">{ticket.title}</h1>
            <p className="text-sm text-slate-400 mt-2">Opened {new Date(ticket.createdAt).toLocaleString()} by <span className="text-slate-300">Customer</span></p>
          </div>
          <div className="flex gap-2 items-center flex-wrap">
            <Badge variant={ticket.status}>{ticket.status}</Badge>
            <Badge variant={ticket.priority}>{ticket.priority}</Badge>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-6 border-t border-slate-700 pt-6">
          <div className="flex-1 space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-2">Description</h3>
              <p className="text-slate-300 bg-slate-900/50 p-4 rounded-lg border border-slate-700/50 whitespace-pre-wrap">
                {ticket.description}
              </p>
            </div>

            <div className="border-t border-slate-700 pt-6">
              <h3 className="text-lg font-semibold text-slate-100 mb-4">Comments</h3>
              <div className="space-y-4 mb-6">
                {comments.map(comment => (
                  <div key={comment._id} className="bg-slate-800/80 p-4 rounded-lg border border-slate-700/50">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium text-emerald-400">{comment.author?.name}</span>
                      <span className="text-xs text-slate-500">{new Date(comment.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="text-slate-300">{comment.body}</p>
                  </div>
                ))}
              </div>
              <form onSubmit={handleAddComment} className="flex gap-2">
                <Input
                  className="flex-1"
                  placeholder="Type your comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                />
                <Button type="submit" disabled={!newComment.trim()}>
                  <Send className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Comment</span>
                </Button>
              </form>
            </div>
          </div>

          <div className="w-full sm:w-64 space-y-6 shrink-0 border-t sm:border-t-0 sm:border-l border-slate-700 sm:pl-6 pt-6 sm:pt-0">
            <div>
              <label className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-2 block">Status</label>
              <select 
                value={ticket.status} 
                onChange={handleStatusChange}
                className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-md focus:ring-emerald-500 focus:border-emerald-500 p-2.5"
              >
                <option value="open">Open</option>
                <option value="in-progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            
            <div className="space-y-2">
              <Button variant="secondary" className="w-full justify-start" onClick={() => setIsShareModalOpen(true)}>
                <Share2 className="h-4 w-4 mr-2" /> Share Ticket
              </Button>
              <Button variant="danger" className="w-full justify-start">
                <Trash2 className="h-4 w-4 mr-2" /> Delete Ticket
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Modal isOpen={isShareModalOpen} onClose={() => setIsShareModalOpen(false)} title="Share Ticket">
        <p className="text-sm text-slate-400 mb-4">Share this ticket with another member of your organization.</p>
        <Input 
          label="User ID" 
          placeholder="Enter user ID..." 
          value={shareUserId}
          onChange={(e) => setShareUserId(e.target.value)}
        />
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setIsShareModalOpen(false)}>Cancel</Button>
          <Button onClick={() => setIsShareModalOpen(false)}>Share</Button>
        </div>
      </Modal>
    </div>
  );
};
