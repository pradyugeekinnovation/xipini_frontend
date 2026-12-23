import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import './BridalBook.css';

export function BridalBook({ cover }) {
  const pages = [...new Set([cover || '/images/bridal-mekhela.jpg',
    '/images/pat-ivory-crimson.jpg', '/images/hero-mekhela.jpg'])];
  const book = useRef(null);
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [page, setPage] = useState(0);
  const [turning, setTurning] = useState(false);
  const current = pages[page % pages.length];
  const next = pages[(page + 1) % pages.length];

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= .25),
      {threshold: .25});
    observer.observe(book.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduced) setTurning(false);
    if (reduced || paused || !visible || turning) return;
    const timer = setTimeout(() => setTurning(true), 3300);
    return () => clearTimeout(timer);
  }, [reduced, paused, visible, turning]);

  return (
    <div ref={book} className="bridal-book" data-turning={turning}>
      <div className="bridal-print" role="img" aria-label={'Bridal Mekhela Sador, look ' + (page % pages.length + 1)}>
        <img src={next} alt="" loading="lazy" />
        <div className="bridal-half"><img src={current} alt="" loading="lazy" /></div>
        <div className="bridal-leaf" onAnimationEnd={event => {
          if (event.target !== event.currentTarget) return;
          setPage(n => (n + 1) % pages.length);
          setTurning(false);
        }}>
          <div className="bridal-face"><img src={current} alt="" loading="lazy" /></div>
          <div className="bridal-face bridal-reverse"><img src={next} alt="" loading="lazy" /></div>
        </div>
      </div>
      {!reduced && <button type="button" className="absolute bottom-3 right-3 grid place-items-center rounded-full w-11 h-11 bg-black/50 border border-white/50 text-white"
        aria-label={paused ? 'Play bridal lookbook' : 'Pause bridal lookbook'} onClick={() => setPaused(p => !p)}>
        {paused ? <Play size={16}/> : <Pause size={16}/>}
      </button>}
    </div>
  );
}
