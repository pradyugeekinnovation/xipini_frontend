import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from './useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export function useScrollReveal(options = {}) {
  const ref = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;

    const direction = options.direction || 'up';
    const distance = options.distance ?? 36;
    const fromVars = {
      opacity: 0,
      y: direction === 'up' ? distance : direction === 'down' ? -distance : 0,
      x: direction === 'left' ? distance : direction === 'right' ? -distance : 0,
      scale: direction === 'scale' ? 0.94 : 1,
    };

    const ctx = gsap.context(() => {
      gsap.fromTo(el, fromVars, {
        y: 0,
        x: 0,
        scale: 1,
        opacity: 1,
        duration: options.duration ?? 0.85,
        delay: options.delay ?? 0,
        ease: options.ease || 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: options.start ?? 'top 86%',
          once: options.once ?? true,
        },
      });
    }, ref);

    return () => ctx.revert();
  }, [
    reduced,
    options.direction,
    options.distance,
    options.duration,
    options.delay,
    options.ease,
    options.start,
    options.once,
  ]);

  return ref;
}

export function useScrollStagger(options = {}) {
  const ref = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const container = ref.current;
    if (!container || reduced) return;

    const selector = options.selector || '[data-gsap-item]';
    const ctx = gsap.context(() => {
      const items = container.querySelectorAll(selector);
      const targets = items.length ? items : container.children;
      if (!targets.length) return;

      gsap.fromTo(
        targets,
        {
          y: options.y ?? 34,
          opacity: 0,
          scale: options.scale ?? 0.97,
        },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: options.duration ?? 0.78,
          stagger: options.stagger ?? 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: container,
            start: options.start ?? 'top 84%',
            once: true,
          },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, [reduced, options.selector, options.y, options.scale, options.duration, options.stagger, options.start]);

  return ref;
}
