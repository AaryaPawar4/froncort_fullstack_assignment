import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Ticket, GitPullRequest, ArrowRight, ShieldCheck, Users } from 'lucide-react';
import { useAuth } from '@shared-ui';

const SUPPORT_ROLES = ['ORG_ADMIN', 'SUPPORT_AGENT', 'REVIEWER_APPROVER', 'PLATFORM_SUPER_ADMIN'];
const REVIEW_ROLES = ['ORG_ADMIN', 'REVIEWER_APPROVER', 'PLATFORM_SUPER_ADMIN'];

export const DashboardSelection = () => {
  const { user, orgRole } = useAuth();
  const navigate = useNavigate();

  const canSupport = SUPPORT_ROLES.includes(orgRole);
  const canReview = REVIEW_ROLES.includes(orgRole);
  const isGuest = orgRole === 'CROSS_ORG_GUEST';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-blue-100 rounded-full blur-[100px] opacity-70"></div>
        <div className="absolute top-[60%] -right-[10%] w-[30%] h-[40%] bg-blue-50 rounded-full blur-[100px] opacity-70"></div>
      </div>

      <div className="z-10 text-center mb-12 max-w-2xl">
        <div className="flex justify-center mb-6">
          <div className="h-16 w-16 bg-white shadow-xl shadow-blue-900/5 rounded-2xl flex items-center justify-center border border-blue-50">
            <ShieldCheck className="h-8 w-8 text-blue-600" />
          </div>
        </div>
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
          Welcome to UnifiedPlatform
        </h1>
        <p className="text-lg text-slate-500 font-medium">
          Hello, {user?.displayName}! Please select the workspace you want to access.
        </p>
      </div>

      <div className="z-10 grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl w-full">
        {/* Support Hub Card */}
        <button
          onClick={() => navigate(isGuest ? '/support/shared' : '/support/tickets')}
          disabled={!canSupport && !isGuest}
          className={`group text-left p-8 rounded-3xl border transition-all duration-300 relative overflow-hidden bg-white
            ${(canSupport || isGuest)
              ? 'border-slate-200 shadow-lg shadow-blue-900/5 hover:shadow-2xl hover:-translate-y-1 hover:border-blue-200 cursor-pointer'
              : 'border-slate-100 opacity-50 cursor-not-allowed'
            }`}
        >
          <div className="flex items-start justify-between mb-6 relative z-10">
            <div className={`p-4 rounded-2xl ${(canSupport || isGuest) ? 'bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors' : 'bg-slate-100 text-slate-400'}`}>
              {isGuest ? <Users className="h-8 w-8" /> : <Ticket className="h-8 w-8" />}
            </div>
            {(canSupport || isGuest) && (
              <ArrowRight className="h-6 w-6 text-slate-300 group-hover:text-blue-600 transition-colors transform group-hover:translate-x-1" />
            )}
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-3 relative z-10">
            {isGuest ? 'Shared Tickets' : 'Support Hub'}
          </h2>
          <p className="text-slate-500 font-medium leading-relaxed relative z-10">
            {isGuest 
              ? 'View and comment on tickets shared with your organization.'
              : 'Manage customer requests, collaborate with your team, and resolve issues.'}
          </p>
          {(canSupport || isGuest) && (
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
          )}
        </button>

        {/* Review Console Card */}
        <button
          onClick={() => navigate('/review/prs')}
          disabled={!canReview}
          className={`group text-left p-8 rounded-3xl border transition-all duration-300 relative overflow-hidden bg-white
            ${canReview 
              ? 'border-slate-200 shadow-lg shadow-blue-900/5 hover:shadow-2xl hover:-translate-y-1 hover:border-blue-200 cursor-pointer' 
              : 'border-slate-100 opacity-50 cursor-not-allowed'
            }`}
        >
          <div className="flex items-start justify-between mb-6 relative z-10">
            <div className={`p-4 rounded-2xl ${canReview ? 'bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors' : 'bg-slate-100 text-slate-400'}`}>
              <GitPullRequest className="h-8 w-8" />
            </div>
            {canReview && (
              <ArrowRight className="h-6 w-6 text-slate-300 group-hover:text-blue-600 transition-colors transform group-hover:translate-x-1" />
            )}
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-3 relative z-10">Review Console</h2>
          <p className="text-slate-500 font-medium leading-relaxed relative z-10">
            Review pull requests, manage approvals, and view unified audit logs.
          </p>
          {canReview && (
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
          )}
        </button>
      </div>
    </div>
  );
};
