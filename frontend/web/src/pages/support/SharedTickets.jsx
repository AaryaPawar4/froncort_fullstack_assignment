import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users } from 'lucide-react';
import { Table, Badge } from '@shared-ui';
import { ticketsApi } from '../../api/ticketsApi';

export const SharedTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    ticketsApi.getSharedTickets()
      .then((data) => setTickets(Array.isArray(data) ? data.filter(Boolean) : []))
      .catch(() => setTickets([]))
      .finally(() => setIsLoading(false));
  }, []);

  const columns = [
    { header: 'Title', accessor: 'title', cell: (row) => <span className="font-medium">{row.title}</span> },
    { header: 'Status', accessor: 'status', cell: (row) => <Badge variant={row.status}>{row.status}</Badge> },
    { header: 'Priority', accessor: 'priority', cell: (row) => <Badge variant={row.priority}>{row.priority}</Badge> },
    {
      header: 'Created',
      accessor: 'createdAt',
      cell: (row) => <span className="text-slate-500">{new Date(row.createdAt).toLocaleDateString()}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <Users className="h-5 w-5 text-blue-600" /> Shared with me
        </h1>
        <p className="text-sm text-slate-500">Tickets shared from partner organizations</p>
      </div>
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      ) : (
        <Table
          columns={columns}
          data={tickets}
          emptyMessage="No shared tickets yet."
          onRowClick={(row) => navigate(`/support/tickets/${row._id}`)}
        />
      )}
    </div>
  );
};
