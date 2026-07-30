import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { Button, Input } from '@shared-ui';
import { ticketsApi } from '../api/ticketsApi';

export const TicketCreate = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'low',
    assignee: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await ticketsApi.createTicket({
        title: formData.title,
        description: formData.description,
        priority: formData.priority,
        assigneeId: formData.assignee || null,
      });
      navigate('/tickets');
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <button 
        onClick={() => navigate('/tickets')}
        className="flex items-center text-sm text-slate-400 hover:text-emerald-400 transition-colors"
      >
        <ArrowLeft className="h-4 w-4 mr-1" /> Back to tickets
      </button>

      <div className="glass-panel p-6 sm:p-8 rounded-2xl shadow-xl border border-slate-700/50">
        <h1 className="text-2xl font-bold text-slate-100 mb-6 border-b border-slate-700 pb-4">Create New Ticket</h1>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Title"
            required
            placeholder="Brief summary of the issue..."
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
          />

          <Input
            label="Description"
            required
            type="textarea"
            placeholder="Detailed description..."
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Priority</label>
              <select 
                value={formData.priority}
                onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value }))}
                className="flex w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Assignee (Optional)</label>
              <select 
                value={formData.assignee}
                onChange={(e) => setFormData(prev => ({ ...prev, assignee: e.target.value }))}
                className="flex w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              >
                <option value="">Unassigned</option>
                <option value="user1">Alice (Support)</option>
                <option value="user2">Bob (Engineering)</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-700">
            <Button type="submit" isLoading={isLoading}>
              <Save className="h-4 w-4 mr-2" />
              Create Ticket
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
