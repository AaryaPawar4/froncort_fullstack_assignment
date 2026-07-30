import React from 'react';
import { Layout, Input, Badge } from '@shared-ui';

export const UnifiedAuditViewer = () => {
  const logs = [
    { id: 'log-1', action: 'Pull Request Approved', user: 'Alex Chen', time: '10:23 AM', type: 'success' },
    { id: 'log-2', action: 'User Logged In', user: 'Sarah Smith', time: '09:15 AM', type: 'info' },
    { id: 'log-3', action: 'Settings Updated', user: 'Admin User', time: 'Yesterday', type: 'warning' },
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white mb-1">Unified Audit Logs</h1>
            <p className="text-slate-400 text-sm">Track all system activities and events.</p>
          </div>
        </div>

        <div className="bg-slate-900/50 border border-slate-800/60 rounded-xl p-4 backdrop-blur-sm shadow-lg flex gap-4">
          <Input placeholder="Search logs..." className="flex-1" />
          <Input type="date" className="w-48" />
          <select className="bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2.5 text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 outline-none backdrop-blur-sm">
            <option value="all">All Events</option>
            <option value="auth">Authentication</option>
            <option value="prs">Pull Requests</option>
          </select>
        </div>

        <div className="relative">
          <div className="absolute top-0 bottom-0 left-9.75 w-px bg-slate-800/60 z-0"></div>
          <div className="space-y-6 relative z-10">
            {logs.map((log) => (
              <div key={log.id} className="flex gap-6 group hover:-translate-y-0.5 transition-transform">
                <div className="w-20 text-right pt-2 text-xs font-medium text-slate-500 shrink-0">{log.time}</div>
                <div className="w-10 h-10 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0 z-10 shadow-lg group-hover:border-indigo-500/50 transition-colors">
                  <div className={`w-3 h-3 rounded-full ${
                    log.type === 'success' ? 'bg-emerald-500 shadow-emerald-500/50' : 
                    log.type === 'warning' ? 'bg-amber-500 shadow-amber-500/50' : 
                    'bg-blue-500 shadow-blue-500/50'
                  } shadow-lg`}></div>
                </div>
                <div className="flex-1 bg-slate-900/40 border border-slate-800/60 rounded-xl p-4 backdrop-blur-sm group-hover:bg-slate-800/40 transition-colors shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-semibold text-slate-200">{log.action}</h4>
                    <Badge variant={log.type}>{log.type}</Badge>
                  </div>
                  <p className="text-sm text-slate-400">Initiated by <span className="text-slate-300 font-medium">{log.user}</span></p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};
