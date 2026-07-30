import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { GitPullRequest, ScrollText } from 'lucide-react';
import { AuthProvider, ProtectedRoute, Layout, useAuth } from '@shared-ui';
import { Login } from './pages/Login';
import { PRList } from './pages/PRList';
import { PRDetail } from './pages/PRDetail';
import { PRCreate } from './pages/PRCreate';
import { UnifiedAuditViewer } from './pages/UnifiedAuditViewer';

const REVIEW_ROLES = ['ORG_ADMIN', 'REVIEWER_APPROVER', 'PLATFORM_SUPER_ADMIN'];

const reviewNav = [
  {
    title: 'Review Console',
    items: [
      { name: 'Pull Requests', href: '/prs', icon: GitPullRequest },
      { name: 'Audit Log', href: '/audit', icon: ScrollText },
    ],
  },
];

function AppShell() {
  const { orgRole } = useAuth();
  const canReview = REVIEW_ROLES.includes(orgRole);
  const defaultRoute = canReview ? '/prs' : '/login';

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <ProtectedRoute>
            <Layout appName="Review Console" navSections={canReview ? reviewNav : []} />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to={defaultRoute} replace />} />
        {canReview && (
          <>
            <Route path="/prs" element={<PRList />} />
            <Route path="/prs/create" element={<PRCreate />} />
            <Route path="/prs/:id" element={<PRDetail />} />
            <Route path="/audit" element={<UnifiedAuditViewer />} />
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
