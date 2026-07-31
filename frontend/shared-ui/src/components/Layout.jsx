import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { OrgSwitcher } from './OrgSwitcher';
import { NotificationBell } from './NotificationBell';
import { useAuth } from '../hooks/useAuth';

export const Layout = ({ appName = 'UnifiedPlatform', navSections = [] }) => {
  const { user, logout } = useAuth();

  return (
    <div className="flex h-screen bg-slate-50/50 text-slate-800 font-sans selection:bg-blue-100">
      {navSections.length > 0 && (
        <aside className="w-64 border-r border-slate-200/60 bg-white flex flex-col shrink-0 shadow-sm z-10 relative">
          <div className="p-5 border-b border-slate-200/60">
            <div className="flex items-center gap-3 mb-5">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-blue-500 shadow-md shadow-blue-600/20 text-white font-extrabold text-sm">U</div>
              <div className="text-xl font-extrabold text-slate-900 tracking-tight">{appName}</div>
            </div>
            <OrgSwitcher />
          </div>
          <nav className="flex-1 p-3 space-y-4 overflow-y-auto">
            {navSections.map((section) => (
              <div key={section.title}>
                <p className="px-3 mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {section.title}
                </p>
                <div className="space-y-0.5">
                  {section.items.map((item) => (
                    <NavLink
                      key={item.href}
                      to={item.href}
                      end={item.href === '/'}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 group ${
                          isActive
                            ? 'bg-blue-50/80 text-blue-700 shadow-sm shadow-blue-900/5'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 hover:translate-x-1'
                        }`
                      }
                    >
                      {item.icon && <item.icon className={`h-4 w-4 transition-colors ${window.location.pathname === item.href ? 'text-blue-600' : 'text-slate-400 group-hover:text-blue-600'}`} />}
                      {item.name}
                    </NavLink>
                  ))}
                </div>
              </div>
            ))}
          </nav>
          <div className="p-4 border-t border-slate-200/60 bg-slate-50/30">
            <div className="flex flex-col gap-1">
              <div className="text-sm font-semibold text-slate-800 truncate">{user?.displayName}</div>
              <div className="text-xs text-slate-500 font-medium truncate mb-2">{user?.email}</div>
            </div>
            <button
              onClick={logout}
              className="w-full text-left px-3 py-2 text-sm font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              Sign out
            </button>
          </div>
        </aside>
      )}

      <main className="flex-1 flex flex-col overflow-hidden relative">
        <header className="h-16 border-b border-slate-200/60 bg-white/80 backdrop-blur-md flex items-center justify-between px-8 shrink-0 z-10 sticky top-0">
          <h1 className="text-lg font-bold text-slate-800 tracking-tight">Workspace</h1>
          <NotificationBell />
        </header>
        <div className="flex-1 overflow-auto p-6">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
};
