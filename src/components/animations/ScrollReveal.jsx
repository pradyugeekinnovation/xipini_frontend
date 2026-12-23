import React from 'react';
import { useScrollReveal, useScrollStagger } from '../../hooks/useScrollReveal';

export function ScrollReveal({
  children,
  direction = 'up',
  distance = 36,
  duration = 0.85,
  delay = 0,
  className = '',
  as: Tag = 'div',
}) {
  const ref = useScrollReveal({ direction, distance, duration, delay });
  return (
    <Tag ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </Tag>
  );
}

export function ScrollStaggerGrid({
  children,
  className = '',
  stagger = 0.08,
  y = 34,
  selector = '[data-gsap-item]',
}) {
  const ref = useScrollStagger({ stagger, y, selector });
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
