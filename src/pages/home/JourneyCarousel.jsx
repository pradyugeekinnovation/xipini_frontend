import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import './JourneyCarousel.css';

export function JourneyCarousel({steps}) {
  const root = useRef(null);
  const touch = useRef(null);
  const reduced = useReducedMotion();
  const [position, setPosition] = useState(0);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const index = n => ((n % steps.length) + steps.length) % steps.length;
  const move = delta => setPosition(n => n + delta);
  const playing = visible && !paused && !hover && !reduced;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= 0.3),
      {threshold: 0.3});
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setPosition(n => n + 1), 4500);
    return () => clearTimeout(timer);
  }, [playing, position]);

  return (
    <section ref={root} className="silk-journey" aria-labelledby="journey-title" aria-roledescription="carousel"
      onKeyDown={e => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          move(e.key === 'ArrowLeft' ? -1 : 1);
        }
      }}>
      <h3 id="journey-title" className="font-display text-2xl md:text-4xl text-champagne text-center">
        Journey of a Mekhela Sador
      </h3>
      <div className="journey-deck" aria-live={playing ? 'off' : 'polite'}
        onMouseMove={() => setHover(true)} onMouseLeave={() => setHover(false)}
        onTouchStart={e => { touch.current = e.touches[0]; }}
        onTouchEnd={e => {
          if (!touch.current) return;
          const end = e.changedTouches[0];
          const dx = end.clientX - touch.current.clientX;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(end.clientY - touch.current.clientY)) move(dx < 0 ? 1 : -1);
          touch.current = null;
        }}>
        {[-3,-2,-1,0,1,2,3].map(offset => {
          const item = steps[index(position + offset)];
          const depth = Math.abs(offset);
          return (
            <article key={position + offset} aria-hidden={offset !== 0}
              className="journey-card" data-depth={depth}
              style={{'--slot': offset, zIndex: 4 - depth}}>
              <div className="journey-photo">
                <img src={item.image} alt="" loading="lazy" draggable="false" />
                <span>Stage {item.step}</span>
              </div>
              <div className="journey-copy">
                <h4 className="font-display text-2xl text-ivory">{item.title}</h4>
                <p className="text-sm leading-relaxed text-champagne">{item.desc}</p>
                <div className="journey-footer text-gold">
                  <span lang="as" className="font-assamese">{item.assamese}</span>
                  <span>{item.step} / {String(steps.length).padStart(2,'0')}</span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <div className="journey-controls" onFocus={e => {
        if (e.target.matches(':focus-visible') && !e.target.hasAttribute('data-play')) setPaused(true);
      }}>
        <button type="button" aria-label="Previous stage" onClick={() => move(-1)}><ArrowLeft size={18}/></button>
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {steps.map((item,i) => <i key={item.step} className={index(position) === i ? 'active' : ''}/>)}
        </div>
        <button type="button" aria-label="Next stage" onClick={() => move(1)}><ArrowRight size={18}/></button>
        {!reduced && <button type="button" data-play="" aria-label={paused ? 'Play journey' : 'Pause journey'}
          onClick={() => setPaused(p => !p)}>{paused ? <Play size={15}/> : <Pause size={15}/>}</button>}
      </div>
    </section>
  );
}
