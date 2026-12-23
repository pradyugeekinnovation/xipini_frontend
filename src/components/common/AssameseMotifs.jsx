import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '../../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export function JaapiMotif({ className = 'w-8 h-8', color = 'currentColor' }) {
  return (
    <svg viewBox="0 0 64 40" fill="none" className={className} aria-hidden="true">
      <path
        d="M32 4C26 14 14 26 4 30C14 33 24 35 32 35C40 35 50 33 60 30C50 26 38 14 32 4Z"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M32 4V35" stroke={color} strokeWidth="1.2" />
      <path d="M22 18C26 20 38 20 42 18" stroke={color} strokeWidth="1.2" />
      <path d="M13 26C21 29 43 29 51 26" stroke={color} strokeWidth="1.2" />
      <circle cx="32" cy="14" r="2" fill={color} />
    </svg>
  );
}

export function XoraiMotif({ className = 'w-8 h-8', color = 'currentColor' }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path d="M24 5L27 11H21L24 5Z" stroke={color} strokeWidth="1.4" />
      <path d="M12 16C15 12 33 12 36 16C34 22 29 24 24 24C19 24 14 22 12 16Z" stroke={color} strokeWidth="1.4" />
      <path d="M8 24H40C38 28 31 30 24 30C17 30 10 28 8 24Z" stroke={color} strokeWidth="1.4" />
      <path d="M21 30L18 40H30L27 30" stroke={color} strokeWidth="1.4" />
      <path d="M13 42H35" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function KolkaDivider({ className = '', label }) {
  const wrapRef = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.kolka-line',
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
        }
      );
    }, wrapRef);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <div ref={wrapRef} className={`flex items-center justify-center gap-4 my-4 ${className}`}>
      <div
        style={{ transformOrigin: 'right center' }}
        className="kolka-line h-[1px] flex-1 max-w-[140px] bg-gradient-to-r from-transparent to-gold/80"
      />
      <svg viewBox="0 0 80 24" className="w-16 h-5 text-gold-dark shrink-0" fill="none" aria-hidden="true">
        <path
          d="M40 2C45 7 45 17 40 22C35 17 35 7 40 2Z"
          stroke="currentColor"
          strokeWidth="1.3"
        />
        <path d="M24 12L30 7L35 12L30 17L24 12Z" stroke="currentColor" strokeWidth="1.2" />
        <path d="M56 12L50 7L45 12L50 17L56 12Z" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="14" cy="12" r="1.8" fill="currentColor" />
        <circle cx="66" cy="12" r="1.8" fill="currentColor" />
      </svg>
      {label && (
        <span className="text-[11px] uppercase tracking-widest text-gold font-medium px-2">
          {label}
        </span>
      )}
      <div
        style={{ transformOrigin: 'left center' }}
        className="kolka-line h-[1px] flex-1 max-w-[140px] bg-gradient-to-l from-transparent to-gold/80"
      />
    </div>
  );
}

export function XipiniLogo({ dark = false, size = 'md' }) {
  const sizes = {
    sm: 'h-10 w-[68px]',
    md: 'h-12 md:h-14 w-[84px] md:w-[98px]',
    lg: 'h-20 w-[138px]',
  };
  return (
    <span className="inline-flex items-center gap-2.5 select-none group">
      <span className={`relative overflow-hidden border transition-all duration-300 ${sizes[size]} ${
        dark ? 'border-gold/75 shadow-gold' : 'border-gold/80 shadow-sm group-hover:border-burgundy'
      }`}>
        <img
          src="/images/xipini-logo.jpg"
          alt="xipini"
          className="w-full h-full object-cover object-center scale-[1.12] group-hover:scale-[1.16] transition-transform duration-500"
        />
      </span>
    </span>
  );
}
