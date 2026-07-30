import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Filter } from 'lucide-react';
import { Button, Input, Table, Badge } from '@shared-ui';
import { ticketsApi } from '../api/ticketsApi';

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
      setTickets(Array.isArray(data) ? data : data.tickets || []);
    } catch (error) {
      console.error('Failed to fetch tickets:', error);
      setTickets([]);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredTickets = tickets.filter(t => t.title.toLowerCase().includes(search.toLowerCase()));

  const columns = [
    { header: 'Title', accessor: 'title', className: 'w-1/3', cell: (row) => <span className="font-medium text-slate-200">{row.title}</span> },
    { header: 'Status', accessor: 'status', cell: (row) => <Badge variant={row.status}>{row.status.replace('-', ' ')}</Badge> },
    { header: 'Priority', accessor: 'priority', cell: (row) => <Badge variant={row.priority}>{row.priority}</Badge> },
    { header: 'Assignee', accessor: 'assignee', cell: (row) => <span className="text-slate-400">{row.assignee || 'Unassigned'}</span> },
    { header: 'Created', accessor: 'createdAt', cell: (row) => <span className="text-slate-400">{new Date(row.createdAt).toLocaleDateString()}</span> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Tickets</h1>
          <p className="text-sm text-slate-400 mt-1">Manage and resolve customer requests</p>
        </div>
        <Button onClick={() => navigate('/tickets/new')} className="shrink-0 group">
          <Plus className="mr-2 h-4 w-4 transition-transform group-hover:rotate-90" />
          Create Ticket
        </Button>
      </div>

      <div className="glass-panel p-4 rounded-xl flex flex-col sm:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            className="pl-10 bg-slate-900/50" 
            placeholder="Search tickets..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="h-4 w-4 text-slate-400" />
          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-md focus:ring-emerald-500 focus:border-emerald-500 block w-full p-2.5"
          >
            <option value="">All Statuses</option>
            <option value="open">Open</option>
            <option value="in-progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent"></div>
        </div>
      ) : (
        <Table 
          columns={columns} 
          data={filteredTickets} 
          onRowClick={(row) => navigate(`/tickets/${row._id}`)} 
        />
      )}
    </div>
  );
};
