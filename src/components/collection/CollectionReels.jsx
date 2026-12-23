import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const reels = [
  { clip: 'bihu', title: 'Rongali Bihu', poster: 'bihu-festive-sador', route: '/collections/special' },
  { clip: 'bridal', title: 'The bridal drape', poster: 'bridal-mekhela', route: '/collections/wedding-special' },
  { clip: 'emerald', title: 'Emerald Muga', poster: 'lounge-emerald-muga', route: '/collections/premium-lounge' },
  { clip: 'eri', title: 'Modern Eri', poster: 'eri-contemporary', route: '/collections/general' },
  { clip: 'loom', title: 'At the loom', poster: 'weaver-loom', route: '/designers' },
];

function Reel({ reel, index, reduced }) {
  const media = useRef(null);
  const progress = useRef(null);
  const [visible, setVisible] = useState(false);
  const [manual, setManual] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.intersectionRatio >= 0.55);
    }, { threshold: [0, 0.55] });
    observer.observe(media.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = media.current;
    if (visible && (manual ?? !reduced)) {
      video.play().catch(() => setPlaying(false));
    } else {
      video.pause();
    }
  }, [visible, manual, reduced]);

  return (
    <article className="relative snap-start shrink-0 w-[76%] sm:w-[48%] md:w-[32%] lg:w-[24%] aspect-[9/16] bg-burgundy overflow-hidden text-ivory">
      <video
        ref={media}
        className="absolute inset-0 h-full w-full object-cover"
        poster={`/images/${reel.poster}.jpg`}
        src={`/reels/${reel.clip}.webm`}
        muted playsInline loop preload="none"
        aria-label={reel.title}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
        onTimeUpdate={({ currentTarget: v }) => {
          if (Number.isFinite(v.duration) && v.duration > 0) {
            progress.current.style.transform = 'scaleX(' + v.currentTime / v.duration + ')';
          }
        }}
      />
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#200710]/95 via-[#200710]/25 to-black/40" />
      <span className="absolute top-5 left-5 font-editorial text-xl italic drop-shadow-md bg-black/60 px-2 rounded-sm">0{index+1}</span>
      {!failed && (
        <button type="button" aria-label={(playing ? 'Pause ' : 'Play ') + reel.title}
          className="absolute inset-0 flex justify-end items-start p-4 group focus-visible:outline-offset-[-4px]"
          onClick={() => {
            if (playing) {
              media.current.pause();
              setManual(false);
            } else {
              media.current.play().catch(() => setPlaying(false));
              setManual(true);
            }
          }}>
          <span className="rounded-full p-3 bg-black/35 border border-white/60 backdrop-blur-sm group-hover:bg-burgundy">
            {playing ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
          </span>
        </button>
      )}
      <Link to={reel.route} className="absolute bottom-0 inset-x-0 flex items-end justify-between gap-1 px-5 pt-4 pb-7 group">
        <span>
          <span className="block font-display text-2xl">{reel.title}</span>
          <span className="block mt-2 text-[10px] uppercase tracking-[0.2em] text-champagne">
            {reel.clip === 'loom' ? 'Meet the designers' : 'Shop collection'}
          </span>
        </span>
        <ArrowUpRight className="shrink-0 group-hover:text-gold" size={20} />
      </Link>
      <div className="absolute left-5 right-5 bottom-3 h-0.5 bg-white/30 pointer-events-none">
        <div ref={progress} className="h-full bg-gold origin-left scale-x-0" />
      </div>
    </article>
  );
}

export function CollectionReels() {
  const track = useRef(null);
  const reduced = useReducedMotion();
  function move(direction) {
    const row = track.current;
    const step = row.children[1].offsetLeft - row.children[0].offsetLeft;
    const end = row.scrollWidth - row.clientWidth;
    let left = row.scrollLeft + direction * step;
    if (direction > 0 && row.scrollLeft >= end - 2) left = 0;
    if (direction < 0 && row.scrollLeft <= 2) left = end;
    row.scrollTo({ left, behavior: reduced ? 'instant' : 'smooth' });
  }
  return (
    <div className="mb-6 md:mb-8" role="region" aria-label="Collection reels">
      <div className="flex items-end justify-between gap-3 mb-6">
        <div>
          <p className="text-[11px] tracking-[0.26em] uppercase text-burgundy font-semibold mb-2">xipini reels</p>
          <h2 className="font-display text-3xl md:text-5xl text-burgundy">Silk in motion</h2>
        </div>
        <div className="flex gap-2">
          {[-1, 1].map(direction => (
            <button type="button" key={direction} onClick={() => move(direction)}
              className="p-3 border border-gold/70 rounded-full text-burgundy hover:bg-burgundy hover:text-ivory transition-colors"
              aria-label={direction < 0 ? 'Previous reel' : 'Next reel'}>
              {direction < 0 ? <ArrowLeft size={18} /> : <ArrowRight size={18} />}
            </button>
          ))}
        </div>
      </div>
      <div ref={track} className="relative flex gap-[4%] md:gap-[2%] lg:gap-[1.3333%] overflow-x-auto snap-x snap-mandatory [scrollbar-width:none]">
        {reels.map((reel, index) => <Reel key={reel.clip} {...{ reel, index, reduced }} />)}
      </div>
    </div>
  );
}
