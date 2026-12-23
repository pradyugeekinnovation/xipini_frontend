import React from 'react';

export function DesignBrief({ request, showContact = false }) {
  return (
    <div className="space-y-2 text-sm break-words">
      <p>{request.fabric} · {request.assignedDesignerName || 'Awaiting assignment'}</p>
      {showContact && <p>{request.email}</p>}
      {request.instructions && <p className="whitespace-pre-wrap">{request.instructions}</p>}
      {request.sample && (
        <a className="inline-block underline" href={request.sample} download="design-sample.jpg">
          <img src={request.sample} className="max-h-48 mb-1" alt="Customer design sample" />
          Download sample
        </a>
      )}
    </div>
  );
}
