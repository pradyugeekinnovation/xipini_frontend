import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useUI } from '../../context/UIContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export function CustomCursor() {
  const cursorRef = useRef(null);
  const { cursorLabel, cursorActive } = useUI();
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced || typeof window === 'undefined') return;
    if (window.matchMedia('(hover: none)').matches) return;

    const el = cursorRef.current;
    if (!el) return;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.25, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.25, ease: 'power3.out' });

    const onMove = (e) => {
      xTo(e.clientX);
      yTo(e.clientY);
    };

    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, [reduced]);

  if (reduced) return null;

  return (
    <div
      ref={cursorRef}
      className={`custom-cursor-root fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 z-[90] pointer-events-none flex items-center justify-center rounded-full border transition-all duration-300 ${
        cursorActive || cursorLabel
          ? 'w-14 h-14 bg-burgundy/85 border-gold text-ivory scale-100'
          : 'w-6 h-6 border-gold/80 bg-transparent scale-100'
      }`}
    >
      {cursorLabel && (
        <span className="text-[9px] uppercase tracking-widest font-medium text-gold">
          {cursorLabel}
        </span>
      )}
    </div>
  );
}
