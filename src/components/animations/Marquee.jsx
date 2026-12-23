import React from 'react';
import { JaapiMotif } from '../common/AssameseMotifs';

export function Marquee({ items = [], dark = false, className = '' }) {
  const repeated = [...items, ...items, ...items, ...items];
  return (
    <div
      className={`overflow-hidden border-y ${
        dark
          ? 'bg-burgundy border-gold/30 text-champagne'
          : 'bg-beige/80 border-champagne text-burgundy'
      } py-3 ${className}`}
    >
      <div className="animate-marquee flex items-center gap-8 whitespace-nowrap">
        {repeated.map((text, idx) => (
          <span key={idx} className="inline-flex items-center gap-6 text-xs uppercase tracking-[0.24em] font-medium">
            <span>{text}</span>
            <JaapiMotif className="w-5 h-3.5 text-gold opacity-80" color="#C6A15B" />
          </span>
        ))}
      </div>
    </div>
  );
}
