import { useDialog } from '../../hooks/useDialog';
import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUI } from '../../context/UIContext';
import { useStore } from '../../context/StoreContext';
import { formatINR, calcDiscountedPrice } from '../../utils/formatters';

const TRENDING_TERMS = ['Golden Muga', 'Bridal Kesa Pat', 'Bohag Bihu', 'Kingkhap', 'Majuli Eri'];

export function SearchOverlay() {
  const { isSearchOpen, closeSearch } = useUI();
  const { approvedProducts, approvedDesigners } = useStore();
  const [query, setQuery] = useState('');
  const panel=useDialog(isSearchOpen,closeSearch);
  const navigate = useNavigate();

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { products: approvedProducts.slice(0, 4), designers: approvedDesigners.slice(0, 3) };
    return {
      products: approvedProducts
        .filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.fabric.toLowerCase().includes(q) ||
            p.designerName.toLowerCase().includes(q) ||
            p.motifs.some((m) => m.toLowerCase().includes(q))
        )
        .slice(0, 6),
      designers: approvedDesigners
        .filter(
          (d) =>
            d.labelName.toLowerCase().includes(q) ||
            d.city.toLowerCase().includes(q) ||
            d.specialisation.toLowerCase().includes(q)
        )
        .slice(0, 3),
    };
  }, [query, approvedProducts, approvedDesigners]);

  const go = (to) => {
    closeSearch();
    navigate(to);
  };

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Product search" data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[75] bg-burgundy-dark backdrop-blur-md text-ivory overflow-y-auto"
        >
          <div className="max-w-5xl mx-auto px-6 py-12">
            <div className="flex items-center justify-between mb-10">
              <span className="text-xs uppercase tracking-widest text-gold">
                Search xipini Archives
              </span>
              <button
                type="button"
                onClick={closeSearch}
                aria-label="Close search"
                className="p-2 text-champagne hover:text-gold"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="relative border-b border-gold/50 pb-3 mb-6">
              <Search className="w-6 h-6 text-gold absolute left-0 top-2" />
              <input
                data-initial-focus aria-label="Search products and designers"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Muga silk, Kingkhap, Bihu weaves, or designers..."
                className="w-full bg-transparent pl-10 pr-4 py-1 text-xl md:text-3xl font-display text-ivory placeholder:text-champagne focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 mb-10">
              <span className="text-[11px] uppercase tracking-widest text-champagne mr-2">
                Popular:
              </span>
              {TRENDING_TERMS.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQuery(term)}
                  className="px-3 py-1 text-xs border border-gold/40 text-champagne hover:bg-gold hover:text-charcoal transition-colors"
                >
                  {term}
                </button>
              ))}
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="md:col-span-2 space-y-4">
                <p className="text-xs uppercase tracking-widest text-gold">Weaves & Sets</p>
                {matches.products.length === 0 ? (
                  <p className="text-sm text-champagne">No weaves matched "{query}".</p>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {matches.products.map((prod) => (
                      <button
                        key={prod.id}
                        type="button"
                        onClick={() => go(`/product/${prod.slug}`)}
                        className="flex items-center gap-3.5 text-left bg-ivory/5 hover:bg-ivory/10 border border-gold/20 p-2.5 transition-colors"
                      >
                        <img
                          src={prod.images[0]}
                          alt={prod.name}
                          className="w-16 h-20 object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-display text-sm text-ivory truncate">{prod.name}</p>
                          <p className="text-xs text-champagne truncate">{prod.designerName}</p>
                          <p className="text-xs text-gold mt-1">
                            {formatINR(calcDiscountedPrice(prod.price, prod.discount))}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <p className="text-xs uppercase tracking-widest text-gold">Designers</p>
                <div className="space-y-3">
                  {matches.designers.map((des) => (
                    <button
                      key={des.id}
                      type="button"
                      onClick={() => go(`/designers/${des.slug}`)}
                      className="w-full flex items-center justify-between text-left bg-ivory/5 hover:bg-ivory/10 border border-gold/20 p-3 transition-colors"
                    >
                      <div>
                        <p className="font-display text-sm text-ivory">{des.labelName}</p>
                        <p className="text-xs text-champagne">
                          {des.city} • {des.specialisation}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-gold shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
