import React, { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const DURATION_MS = 5000;

export function LivePhotoVideo({
  src,
  secondarySrc,
  alt = '',
  className = '',
  imgClassName = '',
  stopLinkOnFirstTap = false,
  badgePosition = 'bottom-left',
  loading = 'lazy',
  paused = false,
}) {
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const timerRef = useRef(null);
  const startRef = useRef(0);
  const img1Ref = useRef(null);
  const img2Ref = useRef(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      setIsTouchDevice(window.matchMedia('(hover: none)').matches);
    }
  }, []);

  const stopPlayback = () => {
    setPlaying(false);
    setElapsedMs(0);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  const startPlayback = () => {
    if (reduced || paused) return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (timerRef.current) clearTimeout(timerRef.current);

    startRef.current = performance.now();
    setPlaying(true);

    timerRef.current = setTimeout(() => {
      stopPlayback();
    }, DURATION_MS);
  };

  useEffect(() => { if (paused || reduced) stopPlayback(); }, [paused, reduced]);

  // Preload primary and optional secondary images into Image objects for crisp 60fps canvas reel
  useEffect(() => {
    const i1 = new Image();
    i1.crossOrigin = 'anonymous';
    i1.src = src;
    img1Ref.current = i1;

    if (secondarySrc && secondarySrc !== src) {
      const i2 = new Image();
      i2.crossOrigin = 'anonymous';
      i2.src = secondarySrc;
      img2Ref.current = i2;
    } else {
      img2Ref.current = null;
    }
  }, [src, secondarySrc]);

  // 60fps 5-second cinematic reel renderer
  useEffect(() => {
    if (!playing || reduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const renderFrame = (now) => {
      const elapsed = Math.min(DURATION_MS, now - startRef.current);
      setElapsedMs(elapsed);
      const t = elapsed / DURATION_MS; // 0..1

      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const targetW = Math.max(1, Math.floor(rect.width * dpr));
      const targetH = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const drawCover = (img, zoom, panX, panY, alpha = 1) => {
        if (!img || !img.complete || !img.naturalWidth) return;
        ctx.save();
        ctx.globalAlpha = alpha;
        const imgAspect = img.naturalWidth / img.naturalHeight;
        const boxAspect = w / h;
        let drawW, drawH;
        if (imgAspect > boxAspect) {
          drawH = h * zoom;
          drawW = drawH * imgAspect;
        } else {
          drawW = w * zoom;
          drawH = drawW / imgAspect;
        }
        const dx = (w - drawW) * 0.5 + panX * (drawW - w) * 0.45;
        const dy = (h - drawH) * 0.5 + panY * (drawH - h) * 0.45;
        ctx.drawImage(img, dx, dy, drawW, drawH);
        ctx.restore();
      };

      const img1 = img1Ref.current;
      const img2 = img2Ref.current;

      // Smooth ease curve
      const ease = 0.5 - Math.cos(t * Math.PI) / 2;

      if (img2 && img2.complete && img2.naturalWidth) {
        // Crossfade between primary angle (0..0.55) and secondary angle (0.45..1)
        const zoom1 = 1.03 + ease * 0.13;
        const panX1 = Math.sin(t * Math.PI) * 0.6;
        const panY1 = -ease * 0.45;

        const blend = t < 0.42 ? 0 : t > 0.62 ? 1 : (t - 0.42) / 0.2;
        if (blend < 1) {
          drawCover(img1, zoom1, panX1, panY1, 1 - blend);
        }
        if (blend > 0) {
          const zoom2 = 1.14 - (t - 0.42) * 0.14;
          const panX2 = -0.5 + (t - 0.42) * 1.1;
          drawCover(img2, Math.max(1.02, zoom2), panX2, 0.15, blend);
        }
      } else {
        // Single-photo kinetic lookbook reel (zoom in + gentle S-curve pan + settle)
        const zoom = 1.02 + Math.sin(t * Math.PI) * 0.14;
        const panX = Math.sin(t * Math.PI * 2) * 0.48;
        const panY = Math.cos(t * Math.PI) * 0.35;
        drawCover(img1, zoom, panX, panY, 1);
      }

      // Warm golden silk sheen light sweep
      const sweepPos = (t * 1.6 - 0.3) * (w + h);
      const grad = ctx.createLinearGradient(
        sweepPos - w * 0.25,
        0,
        sweepPos + w * 0.25,
        h * 0.6
      );
      grad.addColorStop(0, 'rgba(232, 215, 183, 0)');
      grad.addColorStop(0.5, 'rgba(232, 215, 183, 0.16)');
      grad.addColorStop(1, 'rgba(198, 161, 91, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle floating golden silk motes
      ctx.fillStyle = 'rgba(232, 215, 183, 0.55)';
      for (let m = 0; m < 10; m++) {
        const px = ((m * 97 + elapsed * 0.03 * ((m % 3) + 1)) % w);
        const py = h - ((m * 73 + elapsed * 0.04 * ((m % 2) + 1)) % h);
        const r = (1.2 + (m % 3) * 0.6) * dpr;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (elapsed < DURATION_MS) {
        rafRef.current = requestAnimationFrame(renderFrame);
      }
    };

    rafRef.current = requestAnimationFrame(renderFrame);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [playing, reduced]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleMouseEnter = () => {
    if (!isTouchDevice) startPlayback();
  };

  const handleMouseLeave = () => {
    if (!isTouchDevice) stopPlayback();
  };

  const handleClick = (e) => {
    // On mobile/touch OR non-link photos, clicking plays the 5-second video!
    if (isTouchDevice) {
      if (!playing) {
        if (stopLinkOnFirstTap) {
          e.preventDefault();
          e.stopPropagation();
        }
        startPlayback();
      }
    } else if (!stopLinkOnFirstTap) {
      // Desktop click on standalone editorial photos restarts 5s reel
      startPlayback();
    }
  };

  const secondsLeft = Math.max(0, Math.ceil((DURATION_MS - elapsedMs) / 1000));
  const progressPct = Math.min(100, (elapsedMs / DURATION_MS) * 100);

  const badgePosClass =
    badgePosition === 'top-left'
      ? 'top-3 left-3'
      : badgePosition === 'bottom-right'
      ? 'bottom-3 right-3'
      : 'bottom-3 left-3';

  return (
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      className={`relative overflow-hidden bg-beige ${className}`}
    >
      {/* Crisp Base Still Photograph */}
      <img
        src={src}
        alt={alt}
        loading={loading}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          playing ? 'opacity-0' : 'opacity-100'
        } ${imgClassName}`}
      />

      {/* 5-Second Live Video Canvas Layer */}
      {playing && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full block pointer-events-none"
        />
      )}

      {/* Subtle Idle Video Indicator Pill */}
      {!playing && !reduced && loading !== 'eager' && (
        <span
          className={`pointer-events-none absolute ${badgePosClass} z-10 inline-flex items-center gap-1 bg-charcoal/85 backdrop-blur-sm border border-gold/40 text-champagne px-2 py-0.5 text-[9px] uppercase tracking-widest`}
        >
          <Play className="w-2.5 h-2.5 fill-gold text-gold" />
          <span>5s</span>
        </span>
      )}

      {/* Active 5-Second Video Countdown & Gold Progress Bar */}
      {playing && (
        <>
          <span
            className={`pointer-events-none absolute ${badgePosClass} z-20 inline-flex items-center gap-1.5 bg-burgundy/90 backdrop-blur-sm border border-gold/60 text-ivory px-2.5 py-0.5 text-[10px] uppercase tracking-widest`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse" />
            <span>0:0{secondsLeft}</span>
          </span>
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-[3px] bg-charcoal/40 z-20">
            <div
              className="h-full bg-gradient-to-r from-gold via-champagne to-gold transition-none"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </>
      )}
    </div>
  );
}
