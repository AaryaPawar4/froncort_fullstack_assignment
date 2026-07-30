import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Button, Table, Badge } from '@shared-ui';
import { prsApi } from '../../api/prsApi';

export const PRList = () => {
  const [prs, setPrs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    prsApi.getPRs()
      .then((data) => setPrs(Array.isArray(data) ? data : []))
      .catch(() => setPrs([]))
      .finally(() => setIsLoading(false));
  }, []);

  const columns = [
    { header: 'Title', accessor: 'title', cell: (row) => <span className="font-medium">{row.title}</span> },
    { header: 'Status', accessor: 'status', cell: (row) => <Badge variant={row.status}>{row.status}</Badge> },
    {
      header: 'Author',
      accessor: 'authorId',
      cell: (row) => <span className="text-slate-500">{row.authorId?.displayName || '—'}</span>,
    },
    {
      header: 'Updated',
      accessor: 'updatedAt',
      cell: (row) => <span className="text-slate-500">{new Date(row.updatedAt || row.createdAt).toLocaleDateString()}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Pull Requests</h1>
          <p className="text-sm text-slate-500">Review and approve code changes</p>
        </div>
        <Button onClick={() => navigate('/review/prs/new')}>
          <Plus className="inline h-4 w-4 mr-1" /> New PR
        </Button>
      </div>
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      ) : (
        <Table columns={columns} data={prs} onRowClick={(row) => navigate(`/review/prs/${row._id}`)} />
      )}
    </div>
  );
};
