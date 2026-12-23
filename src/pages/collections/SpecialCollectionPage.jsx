import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { PageTransition } from '../../components/animations/PageTransition';
import { RevealText } from '../../components/animations/RevealText';
import { ProductGrid } from '../../components/product/ProductGrid';
import { MagneticButton } from '../../components/animations/MagneticButton';

const SPECIAL_TABS = [
  'All Special',
  'Bihu Special',
  'Festive & Puja Wear',
  'Seasonal Edit',
  'Contemporary Fusion',
  'Eri & Muga Specials',
  'Gift Collection',
];

export function SpecialCollectionPage() {
  const { approvedProducts } = useStore();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('All Special');

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && SPECIAL_TABS.includes(tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const specialPool = useMemo(
    () => approvedProducts.filter((p) => p.collectionSlug === 'special' || p.collection === 'Special' || p.fabric === 'Eri Silk'),
    [approvedProducts]
  );

  const displayed = useMemo(() => {
    if (activeTab === 'All Special') return specialPool;
    const exact = specialPool.filter(
      (p) => p.category === activeTab || p.subCategory === activeTab
    );
    return exact.length ? exact : specialPool;
  }, [specialPool, activeTab]);

  return (
    <PageTransition pageTitle="Special Collection">
      {/* Rotating / Editorial Seasonal Banner */}
      <section className="relative store-section bg-burgundy text-ivory overflow-hidden">
        <img
          src="/images/bihu-festive-sador.jpg"
          alt="Bohag Bihu & Festive Collection"
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs uppercase tracking-[0.26em] text-gold font-semibold">
              Collection of the Month • Bohag Bihu & Festive Edit
            </p>
            <RevealText as="h1" className="font-display text-3xl md:text-5xl text-ivory">
              Special Collection
            </RevealText>
            <p className="font-editorial text-xl text-champagne max-w-xl">
              Celebrate Rongali Bihu, Durga Puja, and intimate festivities in Kopou Phool Muga, crimson temple Pat, and Majuli Ahimsa Eri.
            </p>
          </div>
          <div className="lg:col-span-5 bg-[#3D101E]/90 border border-gold/40 p-6 space-y-3">
            <p className="text-[11px] uppercase tracking-widest text-gold font-semibold">
              Bespoke Studio
            </p>
            <h3 className="font-display text-2xl text-ivory">Customise Your Festive Sador</h3>
            <p className="text-xs text-champagne leading-relaxed">
              Pick your preferred Assam silk, Kopou or Jaapi border, and custom dye colour with live 3D preview.
            </p>
            <MagneticButton to="/custom-design" variant="gold">
              <Sparkles className="w-4 h-4" />
              <span>Launch Customise Wizard</span>
            </MagneticButton>
          </div>
        </div>
      </section>

      {/* Tabs + Product Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 store-section">
        <div className="flex flex-wrap gap-2 pb-4 mb-5 border-b border-champagne">
          {SPECIAL_TABS.map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-xs uppercase tracking-widest border transition-colors ${
                  active
                    ? 'bg-burgundy text-ivory border-burgundy'
                    : 'bg-white text-charcoal border-champagne hover:border-burgundy'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
          >
            <ProductGrid products={displayed} />
          </motion.div>
        </AnimatePresence>

        {/* Bottom Customise CTA Banner */}
        <div className="mt-7 bg-beige border border-gold/50 p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-widest text-gold-dark font-semibold">
              Personalised Heritage
            </p>
            <h3 className="font-display text-2xl md:text-3xl text-burgundy">
              Have a specific festive colour or motif in mind?
            </h3>
            <p className="text-sm text-secondary max-w-xl">
              Commission a weaver in Sualkuchi or Tezpur directly through our 7-step Customise studio.
            </p>
          </div>
          <Link
            to="/custom-design"
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-burgundy text-ivory text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors shrink-0"
          >
            <span>Customise Your Sador</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </PageTransition>
  );
}
