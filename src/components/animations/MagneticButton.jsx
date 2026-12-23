import React from 'react';
import { Link } from 'react-router-dom';
import { useMagnetic } from '../../hooks/useMagnetic';

export function MagneticButton({
  children,
  to,
  onClick,
  variant = 'primary',
  className = '',
  type = 'button',
  ...props
}) {
  const magRef = useMagnetic(0.24);

  const variants = {
    primary:
      'bg-burgundy text-ivory border border-burgundy hover:border-gold hover:text-charcoal',
    gold:
      'bg-gold text-charcoal border border-gold hover:text-ivory',
    outline:
      'bg-transparent text-ivory border border-gold/80 hover:text-charcoal',
    outlineDark:
      'bg-transparent text-burgundy border border-burgundy hover:text-ivory',
  };

  const sweepColor =
    variant === 'outline'
      ? 'bg-gold'
      : variant === 'gold'
      ? 'bg-burgundy'
      : variant === 'outlineDark'
      ? 'bg-burgundy'
      : 'bg-gold';

  const content = (
    <span
      ref={magRef}
      className={`group relative inline-flex items-center justify-center gap-2 overflow-hidden px-7 py-3.5 text-xs uppercase tracking-[0.2em] font-medium transition-colors duration-300 ${variants[variant]} ${className}`}
    >
      <span
        className={`absolute inset-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out ${sweepColor}`}
      />
      <span className="relative z-10 inline-flex items-center gap-2 group-hover:text-inherit">
        {children}
      </span>
    </span>
  );

  if (to) {
    return (
      <Link to={to} className="inline-block" {...props}>
        {content}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} className="inline-block" {...props}>
      {content}
    </button>
  );
}
