import React from 'react';

const statusMap = {
  open: 'info',
  'in-progress': 'warning',
  resolved: 'success',
  closed: 'default',
  draft: 'default',
  'in-review': 'warning',
  approved: 'success',
  rejected: 'danger',
  merged: 'success',
  pending: 'warning',
  low: 'default',
  medium: 'info',
  high: 'warning',
  critical: 'danger',
  info: 'info',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
};

export const Badge = ({ children, variant = 'info', className = '' }) => {
  const mapped = statusMap[variant] || variant;
  const variants = {
    info: 'bg-blue-50 text-blue-700 border-blue-200',
    success: 'bg-green-50 text-green-700 border-green-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
    danger: 'bg-red-50 text-red-700 border-red-200',
    default: 'bg-slate-100 text-slate-600 border-slate-200',
  };

  return (
    <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium border capitalize ${variants[mapped] || variants.default} ${className}`}>
      {children}
    </span>
  );
};
