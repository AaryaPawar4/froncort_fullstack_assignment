import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { Button, Input, Table, Badge } from '@shared-ui';
import { ticketsApi } from '../../api/ticketsApi';

export const TicketList = () => {
  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchTickets();
  }, [statusFilter]);

  const fetchTickets = async () => {
    try {
      setIsLoading(true);
      const data = await ticketsApi.listTickets(statusFilter ? { status: statusFilter } : {});
      setTickets(Array.isArray(data) ? data : []);
    } catch {
      setTickets([]);
    } finally {
      setIsLoading(false);
    }
  };

  const filtered = tickets.filter((t) => t.title?.toLowerCase().includes(search.toLowerCase()));

  const columns = [
    { header: 'Title', accessor: 'title', cell: (row) => <span className="font-medium">{row.title}</span> },
    { header: 'Status', accessor: 'status', cell: (row) => <Badge variant={row.status}>{row.status?.replace('-', ' ')}</Badge> },
    { header: 'Priority', accessor: 'priority', cell: (row) => <Badge variant={row.priority}>{row.priority}</Badge> },
    {
      header: 'Assignee',
      accessor: 'assigneeId',
      cell: (row) => <span className="text-slate-500">{row.assigneeId?.displayName || 'Unassigned'}</span>,
    },
    {
      header: 'Created',
      accessor: 'createdAt',
      cell: (row) => <span className="text-slate-500">{new Date(row.createdAt).toLocaleDateString()}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Tickets</h1>
          <p className="text-sm text-slate-500">Manage support requests for your organization</p>
        </div>
        <Button onClick={() => navigate('/support/tickets/new')}>
          <Plus className="inline h-4 w-4 mr-1" /> New Ticket
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input className="pl-9" placeholder="Search tickets..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-slate-300 rounded-md px-3 py-2 text-sm bg-white"
        >
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="in-progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      ) : (
        <Table columns={columns} data={filtered} onRowClick={(row) => navigate(`/support/tickets/${row._id}`)} />
      )}
    </div>
  );
};
