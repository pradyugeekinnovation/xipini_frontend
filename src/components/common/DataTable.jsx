import React from 'react';

export function DataTable({ columns, data, emptyMessage = 'No records found.' }) {
  if (!data || data.length === 0) {
    return (
      <div className="bg-white border border-champagne/80 p-10 text-center text-sm text-muted">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="bg-white border border-champagne/80 overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-champagne bg-beige/50">
            {columns.map((col) => (
              <th
                key={col.key}
                className="px-4 py-3 text-[11px] uppercase tracking-wider font-semibold text-secondary whitespace-nowrap"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-champagne/50 text-sm">
          {data.map((row, idx) => (
            <tr key={row.id || idx} className="hover:bg-ivory/60 transition-colors">
              {columns.map((col) => (
                <td key={col.key} className="px-4 py-3.5 align-middle">
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
