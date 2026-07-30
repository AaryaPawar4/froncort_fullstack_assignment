import React, { useState, useEffect } from 'react';
import { Download, Search } from 'lucide-react';
import { Button, Input, Badge } from '@shared-ui';
import { auditApi } from '../../api/auditApi';

export const AuditViewer = () => {
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState({ action: '', from: '', to: '' });
  const [search, setSearch] = useState('');

  const fetchLogs = async () => {
    try {
      setIsLoading(true);
      const data = await auditApi.getLogs(filters);
      setLogs(Array.isArray(data) ? data : []);
    } catch {
      setLogs([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filtered = logs.filter((log) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      log.action?.toLowerCase().includes(q) ||
      log.actorUserId?.email?.toLowerCase().includes(q) ||
      log.entityType?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Audit Log</h1>
          <p className="text-sm text-slate-500">Track all activity across your organization</p>
        </div>
        <Button variant="secondary" onClick={() => auditApi.exportCsv(filters)}>
          <Download className="inline h-4 w-4 mr-1" /> Export CSV
        </Button>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input className="pl-9" placeholder="Search logs..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Input type="date" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })} className="w-40" />
        <Input type="date" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })} className="w-40" />
        <select
          className="border border-slate-300 rounded-md px-3 py-2 text-sm"
          value={filters.action}
          onChange={(e) => setFilters({ ...filters, action: e.target.value })}
        >
          <option value="">All actions</option>
          <option value="ticket.create">Ticket create</option>
          <option value="ticket.updated">Ticket update</option>
          <option value="ticket.share">Ticket share</option>
          <option value="pr.created">PR create</option>
          <option value="comment.added">Comment</option>
        </select>
        <Button onClick={fetchLogs}>Apply</Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
          {filtered.length === 0 ? (
            <p className="px-4 py-8 text-center text-slate-500">No audit entries found.</p>
          ) : (
            filtered.map((log) => (
              <div key={log._id} className="px-4 py-3 flex items-start justify-between gap-4 hover:bg-slate-50">
                <div>
                  <p className="text-sm font-medium text-slate-800">{log.action}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {log.actorUserId?.displayName || log.actorUserId?.email || 'System'} · {log.entityType}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <Badge variant="info">{log.entityType}</Badge>
                  <p className="text-xs text-slate-400 mt-1">{new Date(log.createdAt).toLocaleString()}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
