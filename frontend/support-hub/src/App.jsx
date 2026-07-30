import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Ticket as TicketIcon, Users } from 'lucide-react';
import { AuthProvider, ProtectedRoute, Layout } from '@shared-ui';
import { Login } from './pages/Login';
import { TicketList } from './pages/TicketList';
import { TicketDetail } from './pages/TicketDetail';
import { TicketCreate } from './pages/TicketCreate';

const supportHubNav = [
  { name: 'Tickets', href: '/tickets', icon: TicketIcon },
  { name: 'Shared with me', href: '/shared', icon: Users },
];

const SharedTicketsPlaceholder = () => (
  <div className="flex flex-col items-center justify-center h-64 text-slate-400">
    <Users className="h-12 w-12 mb-4 opacity-50" />
    <h2 className="text-xl font-semibold text-slate-200">Shared Tickets</h2>
    <p className="mt-2">Tickets shared with you by other organizations will appear here.</p>
  </div>
);

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={
            <ProtectedRoute>
              <Layout navItems={supportHubNav} />
            </ProtectedRoute>
          }>
            <Route path="/tickets" element={<TicketList />} />
            <Route path="/tickets/new" element={<TicketCreate />} />
            <Route path="/tickets/:id" element={<TicketDetail />} />
            <Route path="/shared" element={<SharedTicketsPlaceholder />} />
          </Route>
          <Route path="*" element={<Navigate to="/tickets" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
