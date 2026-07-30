import React from 'react';
import { Table, Badge, Button, Layout } from '@shared-ui';

export const PRList = () => {
  const data = [
    { id: 'PR-102', title: 'Update Authentication Flow', status: 'Pending', author: 'Alex Chen', date: '2h ago' },
    { id: 'PR-101', title: 'Fix Header Alignment', status: 'Approved', author: 'Sarah Smith', date: '5h ago' },
  ];

  const columns = [
    { header: 'PR ID', accessor: 'id', cell: (row) => <span className="font-mono text-indigo-400">{row.id}</span> },
    { header: 'Title', accessor: 'title', cell: (row) => <span className="font-medium text-white">{row.title}</span> },
    { header: 'Status', accessor: 'status', cell: (row) => (
      <Badge variant={row.status === 'Approved' ? 'success' : 'warning'}>{row.status}</Badge>
    )},
    { header: 'Author', accessor: 'author' },
    { header: 'Date', accessor: 'date', cell: (row) => <span className="text-slate-400">{row.date}</span> },
    { header: 'Actions', accessor: 'actions', cell: () => (
      <Button variant="ghost" className="text-sm">Review</Button>
    )}
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white mb-1">Pull Requests</h1>
            <p className="text-slate-400 text-sm">Manage and review code contributions.</p>
          </div>
          <Button>Create PR</Button>
        </div>
        <Table columns={columns} data={data} onRowClick={(row) => console.log('Row clicked', row)} />
      </div>
    </Layout>
  );
};
