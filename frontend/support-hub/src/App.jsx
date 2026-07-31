import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Ticket as TicketIcon, Users } from 'lucide-react';
import { AuthProvider, ProtectedRoute, Layout, useAuth } from '@shared-ui';
import { Login } from './pages/Login';
import { TicketList } from './pages/TicketList';
import { TicketDetail } from './pages/TicketDetail';
import { TicketCreate } from './pages/TicketCreate';
import { SharedTickets } from './pages/SharedTickets';

const SUPPORT_ROLES = ['ORG_ADMIN', 'SUPPORT_AGENT', 'REVIEWER_APPROVER', 'PLATFORM_SUPER_ADMIN'];

function AppShell() {
  const { orgRole } = useAuth();
  
  const canSupport = SUPPORT_ROLES.includes(orgRole);
  const isGuest = orgRole === 'CROSS_ORG_GUEST';
  const defaultRoute = isGuest ? '/shared' : (canSupport ? '/tickets' : '/login');

  const navSections = [];
  
  if (isGuest) {
    navSections.push({
      title: 'Support',
      items: [{ name: 'Shared with me', href: '/shared', icon: Users }],
    });
  } else if (canSupport) {
    navSections.push({
      title: 'Support Hub',
      items: [
        { name: 'Tickets', href: '/tickets', icon: TicketIcon },
        { name: 'Shared with me', href: '/shared', icon: Users },
      ],
    });
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={
        <ProtectedRoute>
          <Layout navSections={navSections} appName="Support Hub" />
        </ProtectedRoute>
      }>
        {canSupport && !isGuest && (
          <>
            <Route path="/tickets" element={<TicketList />} />
            <Route path="/tickets/new" element={<TicketCreate />} />
          </>
        )}
        {(canSupport || isGuest) && (
          <>
            <Route path="/shared" element={<SharedTickets />} />
            <Route path="/tickets/:id" element={<TicketDetail />} />
          </>
        )}
        <Route path="*" element={<Navigate to={defaultRoute} replace />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AuthProvider>
  );
}
