import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '../../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export function RevealText({ children, as: Tag = 'h2', className = '', delay = 0 }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;

    const words = el.querySelectorAll('.reveal-word');
    if (!words.length) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { y: '105%', opacity: 0 },
        {
          y: '0%',
          opacity: 1,
          duration: 0.78,
          stagger: 0.045,
          delay,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, [reduced, delay]);

  if (typeof children !== 'string' || reduced) {
    return <Tag className={className}>{children}</Tag>;
  }

  const parts = children.split(' ');

  return (
    <Tag ref={ref} className={className} aria-label={children}>
      {parts.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom mr-[0.26em]">
          <span className="reveal-word inline-block will-change-transform">{word}</span>
        </span>
      ))}
    </Tag>
  );
}
