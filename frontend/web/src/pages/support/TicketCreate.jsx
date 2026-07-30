import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { Button, Input } from '@shared-ui';
import { ticketsApi } from '../../api/ticketsApi';
import { sessionApi } from '../../api/sessionApi';

export const TicketCreate = () => {
  const navigate = useNavigate();
  const [members, setMembers] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', assigneeId: '' });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    sessionApi.getOrgMembers().then(setMembers).catch(() => setMembers([]));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await ticketsApi.createTicket({
        title: form.title,
        description: form.description,
        priority: form.priority,
        assigneeId: form.assigneeId || null,
      });
      navigate('/support/tickets');
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <button onClick={() => navigate('/support/tickets')} className="flex items-center text-sm text-slate-500 hover:text-blue-700">
        <ArrowLeft className="h-4 w-4 mr-1" /> Back
      </button>
      <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
        <h1 className="text-xl font-bold text-slate-800 mb-6">Create Ticket</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <div>
            <label className="text-sm font-medium text-slate-700 mb-1.5 block">Description</label>
            <textarea
              required
              rows={4}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1.5 block">Priority</label>
              <select
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1.5 block">Assignee</label>
              <select
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
                value={form.assigneeId}
                onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}
              >
                <option value="">Unassigned</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>{m.displayName}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={isLoading}>
              <Save className="inline h-4 w-4 mr-1" /> {isLoading ? 'Creating...' : 'Create'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
