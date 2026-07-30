import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';

export const OrgSwitcher = () => {
  const { activeOrg, memberships, switchOrg } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSwitch = async (orgId) => {
    await switchOrg(orgId);
    setOpen(false);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
      >
        <div className="w-8 h-8 rounded-md bg-blue-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
          {activeOrg?.name?.[0] || 'O'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-slate-800 truncate">{activeOrg?.name || 'Select org'}</div>
          <div className="text-xs text-slate-500">Organization</div>
        </div>
        <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-50 py-1">
          {memberships.map((m) => (
            <button
              key={m.orgId?._id || m.orgId}
              onClick={() => handleSwitch(m.orgId?._id || m.orgId)}
              className={`w-full text-left px-3 py-2 text-sm hover:bg-blue-50 ${
                (m.orgId?._id || m.orgId)?.toString() === (activeOrg?._id)?.toString()
                  ? 'text-blue-700 font-medium'
                  : 'text-slate-700'
              }`}
            >
              {m.orgId?.name || 'Organization'}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
