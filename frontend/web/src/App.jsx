import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Ticket, Users, GitPullRequest, ScrollText, LayoutGrid } from 'lucide-react';
import { AuthProvider, ProtectedRoute, Layout, useAuth } from '@shared-ui';
import { Login } from './pages/Login';
import { TicketList } from './pages/support/TicketList';
import { TicketCreate } from './pages/support/TicketCreate';
import { TicketDetail } from './pages/support/TicketDetail';
import { SharedTickets } from './pages/support/SharedTickets';
import { PRList } from './pages/review/PRList';
import { PRCreate } from './pages/review/PRCreate';
import { PRDetail } from './pages/review/PRDetail';
import { AuditViewer } from './pages/review/AuditViewer';
import { DashboardSelection } from './pages/DashboardSelection';

const SUPPORT_ROLES = ['ORG_ADMIN', 'SUPPORT_AGENT', 'REVIEWER_APPROVER', 'PLATFORM_SUPER_ADMIN'];
const REVIEW_ROLES = ['ORG_ADMIN', 'REVIEWER_APPROVER', 'PLATFORM_SUPER_ADMIN'];

function AppShell() {
  const { orgRole } = useAuth();
  const location = useLocation();

  const canSupport = SUPPORT_ROLES.includes(orgRole);
  const canReview = REVIEW_ROLES.includes(orgRole);
  const isGuest = orgRole === 'CROSS_ORG_GUEST';

  const navSections = [];
  
  if (location.pathname !== '/') {
    navSections.push({
      title: 'Navigation',
      items: [{ name: 'Dashboard Home', href: '/', icon: LayoutGrid }],
    });

    if (location.pathname.startsWith('/support')) {
      if (isGuest) {
        navSections.push({
          title: 'Support',
          items: [{ name: 'Shared with me', href: '/support/shared', icon: Users }],
        });
      } else if (canSupport) {
        navSections.push({
          title: 'Support Hub',
          items: [
            { name: 'Tickets', href: '/support/tickets', icon: Ticket },
            { name: 'Shared with me', href: '/support/shared', icon: Users },
          ],
        });
      }
    } else if (location.pathname.startsWith('/review') && canReview) {
      navSections.push({
        title: 'Review Console',
        items: [
          { name: 'Pull Requests', href: '/review/prs', icon: GitPullRequest },
          { name: 'Audit Log', href: '/review/audit', icon: ScrollText },
        ],
      });
    }
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <ProtectedRoute>
            <Layout appName="UnifiedPlatform" navSections={navSections} />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardSelection />} />
        {canSupport && !isGuest && (
          <>
            <Route path="/support/tickets" element={<TicketList />} />
            <Route path="/support/tickets/new" element={<TicketCreate />} />
          </>
        )}
        {(canSupport || isGuest) && (
          <>
            <Route path="/support/shared" element={<SharedTickets />} />
            <Route path="/support/tickets/:id" element={<TicketDetail />} />
          </>
        )}
        {canReview && (
          <>
            <Route path="/review/prs" element={<PRList />} />
            <Route path="/review/prs/new" element={<PRCreate />} />
            <Route path="/review/prs/:id" element={<PRDetail />} />
            <Route path="/review/audit" element={<AuditViewer />} />
          </>
        )}
        <Route path="*" element={<Navigate to="/" replace />} />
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
