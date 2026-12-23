import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ProductCard } from './ProductCard';
import { useReducedMotion } from '../../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export function ProductGrid({
  products = [],
  dark = false,
  emptyTitle = 'No weaves match your filters',
  onReset,
}) {
  const gridRef = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || reduced || !products.length) return;

    const ctx = gsap.context(() => {
      const cards = grid.querySelectorAll('.gsap-product-card');
      if (!cards.length) return;

      gsap.set(cards, { opacity: 0, y: 30, scale: 0.98 });

      ScrollTrigger.batch(cards, {
        start: 'top 88%',
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.72,
            stagger: 0.065,
            ease: 'power3.out',
            overwrite: true,
          }),
      });
    }, gridRef);

    return () => ctx.revert();
  }, [products, reduced]);

  if (!products.length) {
    return (
      <div className="border border-champagne bg-white/70 p-12 text-center space-y-4">
        <p className="font-display text-2xl text-burgundy">{emptyTitle}</p>
        <p className="text-sm text-muted max-w-md mx-auto">
          Try clearing some filters or explore our bespoke Customise studio to weave your own Mekhela Sador.
        </p>
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="px-6 py-2.5 bg-burgundy text-ivory text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors"
          >
            Reset All Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((prod) => (
        <div key={prod.id} className="gsap-product-card">
          <ProductCard product={prod} dark={dark} />
        </div>
      ))}
    </div>
  );
}
