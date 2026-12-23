import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { LivePhotoVideo } from './LivePhotoVideo';

gsap.registerPlugin(ScrollTrigger);

export function ParallaxImage({
  src,
  secondarySrc,
  alt,
  className = '',
  imgClassName = '',
  speed = 14,
}) {
  const wrapRef = useRef(null);
  const innerRef = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const wrap = wrapRef.current;
    const inner = innerRef.current;
    if (!wrap || !inner || reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        wrap,
        { clipPath: 'inset(8% 0% 8% 0%)', opacity: 0.85 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          duration: 1.0,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: wrap,
            start: 'top 86%',
            once: true,
          },
        }
      );

      gsap.fromTo(
        inner,
        { yPercent: -speed / 2, scale: 1.1 },
        {
          yPercent: speed / 2,
          scale: 1.03,
          ease: 'none',
          scrollTrigger: {
            trigger: wrap,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }, wrapRef);

    return () => ctx.revert();
  }, [reduced, speed]);

  return (
    <div ref={wrapRef} className={`overflow-hidden bg-beige ${className}`}>
      <div ref={innerRef} className="w-full h-full will-change-transform">
        <LivePhotoVideo
          src={src}
          secondarySrc={secondarySrc}
          alt={alt}
          className="w-full h-full"
          imgClassName={imgClassName}
          badgePosition="bottom-left"
        />
      </div>
    </div>
  );
}
