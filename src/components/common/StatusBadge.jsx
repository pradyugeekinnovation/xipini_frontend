import React from 'react';

const STATUS_MAP = {
  Approved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Active: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Settled: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Submitted: 'bg-sky-50 text-sky-800 border-sky-200',
  'Under Review': 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Processing: 'bg-amber-50 text-amber-800 border-amber-200',
  'In Progress': 'bg-amber-50 text-amber-800 border-amber-200',
  Confirmed: 'bg-sky-50 text-sky-800 border-sky-200',
  Dispatched: 'bg-violet-50 text-violet-800 border-violet-200',
  'Out for Delivery': 'bg-gold/15 text-burgundy border-gold/40',
  'Changes Requested': 'bg-orange-50 text-orange-800 border-orange-200',
  Rejected: 'bg-rose-50 text-rose-800 border-rose-200',
  Suspended: 'bg-rose-50 text-rose-800 border-rose-200',
  Draft: 'bg-stone-100 text-stone-700 border-stone-200',
  Hidden: 'bg-stone-100 text-stone-600 border-stone-200',
  Requested: 'bg-amber-50 text-amber-800 border-amber-200',
  'Consultation Scheduled': 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

export function StatusBadge({ status, className = '' }) {
  const style = STATUS_MAP[status] || 'bg-beige text-charcoal border-champagne';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-[11px] font-medium tracking-wide uppercase border ${style} ${className}`}
    >
      {status}
    </span>
  );
}
