import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, ShieldCheck, Crown } from 'lucide-react';
import { PageTransition } from '../../components/animations/PageTransition';
import { RevealText } from '../../components/animations/RevealText';
import { ProductGrid } from '../../components/product/ProductGrid';
import { useStore } from '../../context/StoreContext';
import { useUI } from '../../context/UIContext';

const FabricDrapingCanvas = lazy(() => import('../../components/three/FabricDrapingCanvas'));

const LOUNGE_CATEGORIES = [
  'All Editions',
  'Exclusive Muga Silk',
  'Heritage Collection',
  'Designer Mekhela Sador',
  'Limited Edition',
  'Handcrafted Luxury',
];

export function PremiumLoungePage() {
  const { approvedProducts } = useStore();
  const { openAppointment } = useUI();
  const [searchParams] = useSearchParams();
  const [activeCat, setActiveCat] = useState('All Editions');

  useEffect(() => {
    const c = searchParams.get('cat');
    if (c && LOUNGE_CATEGORIES.includes(c)) setActiveCat(c);
  }, [searchParams]);

  const loungeProducts = useMemo(() => {
    const pool = approvedProducts.filter(
      (p) => p.collectionSlug === 'premium-lounge' || p.collection === 'Premium Lounge' || p.isLimitedEdition
    );
    if (activeCat === 'All Editions') return pool;
    const filtered = pool.filter((p) => p.category === activeCat || p.subCategory === activeCat);
    return filtered.length ? filtered : pool;
  }, [approvedProducts, activeCat]);

  return (
    <PageTransition pageTitle="The Premium Lounge">
      <div className="bg-[#16070B] text-ivory min-h-screen">
        {/* Welcome to the Lounge Entrance */}
        <section className="store-section border-b border-gold/25 relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="lg:col-span-7 space-y-5"
            >
              <div className="inline-flex items-center gap-2 border border-gold/40 px-4 py-1.5 text-[11px] uppercase tracking-[0.26em] text-gold">
                <Crown className="w-3.5 h-3.5" />
                <span>Welcome to the Lounge</span>
              </div>
              <RevealText as="h1" className="font-display text-4xl md:text-6xl text-ivory leading-tight">
                Numbered Heirlooms of Royal Assam
              </RevealText>
              <p className="font-editorial text-xl text-champagne leading-relaxed max-w-2xl">
                Museum-grade limited editions woven with real tested zari, archival Ahom Kingkhap
                motifs, and single-origin upper Assam golden Muga silk.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={openAppointment}
                  className="inline-flex items-center gap-2 px-7 py-3.5 bg-gold text-charcoal text-xs uppercase tracking-[0.2em] font-semibold hover:bg-ivory transition-colors"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Book Private Appointment</span>
                </button>
                <span className="inline-flex items-center gap-2 text-xs text-champagne">
                  <ShieldCheck className="w-4 h-4 text-gold" /> Delivered in Assam Teakwood Heirloom Box
                </span>
              </div>
            </motion.div>

            <div className="lg:col-span-5">
              <Suspense fallback={<div className="h-72 skeleton-shimmer" />}>
                <FabricDrapingCanvas />
              </Suspense>
            </div>
          </div>
        </section>

        {/* Category Filter + Dark Showcase */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 store-section">
          <div className="flex flex-wrap gap-2.5 pb-4 mb-5 border-b border-gold/20">
            {LOUNGE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCat(cat)}
                className={`px-4 py-2 text-xs uppercase tracking-widest border transition-colors ${
                  activeCat === cat
                    ? 'bg-gold text-charcoal border-gold font-semibold'
                    : 'bg-transparent text-champagne border-gold/30 hover:border-gold'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <ProductGrid products={loungeProducts} dark />
        </section>
      </div>
    </PageTransition>
  );
}
