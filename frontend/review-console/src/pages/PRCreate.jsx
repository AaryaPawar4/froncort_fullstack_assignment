import React from 'react';
import { Layout, Input, Button } from '@shared-ui';

export const PRCreate = () => {
  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-white mb-2">Create Pull Request</h1>
          <p className="text-slate-400">Propose new changes to the repository.</p>
        </div>

        <div className="bg-slate-900/50 border border-slate-800/60 rounded-xl p-6 backdrop-blur-sm space-y-6">
          <Input label="Title" placeholder="e.g., Feature: Add dark mode support" />
          
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-300">Description</label>
            <textarea 
              className="w-full h-32 bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all resize-none"
              placeholder="Describe your changes..."
            ></textarea>
          </div>

          <div className="flex items-center gap-4">
            <Input label="Source Branch" defaultValue="feature/dark-mode" className="flex-1" />
            <div className="mt-6 text-slate-500">→</div>
            <Input label="Target Branch" defaultValue="main" className="flex-1" />
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Button variant="ghost">Cancel</Button>
            <Button>Create Pull Request</Button>
          </div>
        </div>
      </div>
    </Layout>
  );
};
