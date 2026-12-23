import React from 'react';

export function StatCard({ title, value, subtitle, icon: Icon, trend }) {
  return (
    <div className="studio-stat bg-white border border-champagne/80 p-5 hover:border-gold transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-widest text-muted font-medium">
            {title}
          </p>
          <p className="mt-2 text-2xl font-display font-semibold text-burgundy">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-muted">{subtitle}</p>}
          {trend && (
            <p className="mt-1.5 text-[11px] font-medium text-emerald-800">{trend}</p>
          )}
        </div>
        {Icon && (
          <div className="w-10 h-10 bg-peacock text-ivory rounded-full flex items-center justify-center shrink-0">
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
}
