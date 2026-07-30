import React from 'react';
import { Layout, Badge, Button } from '@shared-ui';

export const PRDetail = () => {
  return (
    <Layout>
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <header className="border-b border-slate-800/60 pb-6 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold text-white">Update Authentication Flow</h1>
              <span className="text-slate-500 font-mono text-lg">#102</span>
            </div>
            <div className="flex items-center gap-4 text-sm text-slate-400">
              <Badge variant="warning">Review Required</Badge>
              <span>Created by <span className="text-slate-200 font-medium">Alex Chen</span></span>
              <span>2 hours ago</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="danger">Request Changes</Button>
            <Button variant="primary" className="bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20">Approve</Button>
          </div>
        </header>

        {/* Approval Progress */}
        <section className="bg-slate-900/50 border border-slate-800/60 rounded-xl p-6 backdrop-blur-sm">
          <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-4">Approval Progress</h3>
          <div className="flex items-center gap-4">
            <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-linear-to-r from-emerald-500 to-teal-400 w-1/2"></div>
            </div>
            <span className="text-sm font-medium text-slate-300">1 of 2 Approved</span>
          </div>
          <div className="flex gap-4 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">✓</div>
              <span className="text-sm text-slate-300">Sarah Smith</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center border border-slate-700">?</div>
              <span className="text-sm text-slate-300">John Doe</span>
            </div>
          </div>
        </section>

        {/* Diff View */}
        <section className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
          <div className="bg-slate-800/50 px-4 py-3 border-b border-slate-800 flex justify-between items-center">
            <span className="text-sm font-medium text-slate-200 font-mono">src/auth/login.js</span>
            <span className="text-xs text-slate-400">2 files changed</span>
          </div>
          <div className="font-mono text-sm leading-relaxed overflow-x-auto">
            <div className="flex px-4 py-1 text-slate-400 hover:bg-slate-800/30">
              <span className="w-8 text-right mr-4 select-none opacity-50">12</span>
              <span>{'function login(user) {'}</span>
            </div>
            <div className="flex px-4 py-1 bg-red-500/10 text-red-400 hover:bg-red-500/20 border-l-2 border-red-500">
              <span className="w-8 text-right mr-4 select-none opacity-50">-</span>
              <span>{'  return api.post("/auth", user);'}</span>
            </div>
            <div className="flex px-4 py-1 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border-l-2 border-emerald-500">
              <span className="w-8 text-right mr-4 select-none opacity-50">+</span>
              <span>{'  return api.post("/auth/v2/login", { ...user, timestamp: Date.now() });'}</span>
            </div>
            <div className="flex px-4 py-1 text-slate-400 hover:bg-slate-800/30">
              <span className="w-8 text-right mr-4 select-none opacity-50">13</span>
              <span>{'}'}</span>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
};
