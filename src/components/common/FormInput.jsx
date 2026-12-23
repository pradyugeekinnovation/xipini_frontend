import React from 'react';

export function FormInput({
  label,
  error,
  required,
  className = '',
  as = 'input',
  children,
  ...props
}) {
  const generated=React.useId();
  const id=props.id||generated;
  const baseClass =
    'w-full bg-white border border-champagne px-3.5 py-2.5 text-sm text-charcoal focus:outline-none focus:border-burgundy transition-colors';

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label htmlFor={id} className="block text-xs font-medium uppercase tracking-wider text-inherit">
          {label} {required && <span className="text-inherit">*</span>}
        </label>
      )}
      {as === 'textarea' ? (
        <textarea id={id} className={baseClass} {...props} />
      ) : as === 'select' ? (
        <select id={id} className={baseClass} {...props}>
          {children}
        </select>
      ) : (
        <input id={id} className={baseClass} {...props} />
      )}
      {error && <p className="text-xs text-rose-700">{error}</p>}
    </div>
  );
}
