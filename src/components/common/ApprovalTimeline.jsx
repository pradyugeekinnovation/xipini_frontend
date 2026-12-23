import React from 'react';
import { Check, Clock } from 'lucide-react';

export function ApprovalTimeline({ stages = [] }) {
  return (
    <div className="relative flex flex-col sm:flex-row sm:items-start justify-between gap-4 py-3">
      {stages.map((step, idx) => (
        <div key={step.stage} className="relative flex sm:flex-col items-center sm:text-center flex-1 gap-3 sm:gap-2">
          {idx < stages.length - 1 && (
            <div
              className={`hidden sm:block absolute top-4 left-[55%] right-[-45%] h-[1.5px] ${
                step.done ? 'bg-gold' : 'bg-champagne'
              }`}
            />
          )}
          <div
            className={`relative z-10 w-8 h-8 flex items-center justify-center border transition-colors ${
              step.done
                ? 'bg-burgundy border-burgundy text-ivory'
                : 'bg-ivory border-champagne text-muted'
            }`}
          >
            {step.done ? <Check className="w-4 h-4" /> : <Clock className="w-3.5 h-3.5" />}
          </div>
          <div>
            <p className={`text-xs font-medium ${step.done ? 'text-burgundy' : 'text-muted'}`}>
              {step.stage}
            </p>
            <p className="text-[11px] text-muted">{step.date}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
