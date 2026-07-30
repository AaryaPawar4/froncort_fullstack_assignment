import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { Button, Input } from '@shared-ui';
import { prsApi } from '../../api/prsApi';

export const PRCreate = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', status: 'draft', requiredApprovals: 1 });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const pr = await prsApi.createPR(form);
      navigate(`/review/prs/${pr._id}`);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <button onClick={() => navigate('/review/prs')} className="flex items-center text-sm text-slate-500 hover:text-blue-700">
        <ArrowLeft className="h-4 w-4 mr-1" /> Back
      </button>
      <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
        <h1 className="text-xl font-bold text-slate-800 mb-6">Create Pull Request</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <div>
            <label className="text-sm font-medium text-slate-700 mb-1.5 block">Description</label>
            <textarea
              rows={4}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 mb-1.5 block">Required approvals</label>
            <input
              type="number"
              min={1}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              value={form.requiredApprovals}
              onChange={(e) => setForm({ ...form, requiredApprovals: Number(e.target.value) })}
            />
          </div>
          <div className="flex justify-end">
            <Button type="submit" disabled={isLoading}>
              <Save className="inline h-4 w-4 mr-1" /> {isLoading ? 'Creating...' : 'Create'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
