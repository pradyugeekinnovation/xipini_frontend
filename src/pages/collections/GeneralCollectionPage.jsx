import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SlidersHorizontal } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { PageTransition } from '../../components/animations/PageTransition';
import { RevealText } from '../../components/animations/RevealText';
import { ScrollReveal } from '../../components/animations/ScrollReveal';
import { ProductGrid } from '../../components/product/ProductGrid';
import { ProductFilters, ActiveFilterChips } from '../../components/product/ProductFilters';
import { Drawer } from '../../components/common/Drawer';
import { calcDiscountedPrice } from '../../utils/formatters';

gsap.registerPlugin(ScrollTrigger);

const DEFAULT_FILTERS = {
  maxPrice: null,
  category: '',
  fabrics: [],
  colours: [],
  motifs: [],
  occasions: [],
  designerId: '',
  onlyNew: false,
  onlyBestSeller: false,
  inStockOnly: false,
};

export function GeneralCollectionPage() {
  const { approvedProducts, approvedDesigners, collections, catalogLoading, catalogError } = useStore();
  const [searchParams] = useSearchParams();
  const [sortBy, setSortBy] = useState('popularity');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const bannerImgRef = useRef(null);
  const reduced = useReducedMotion();

  const selectedCollection = searchParams.get('collection');
  const title = collections.find(c=>c.slug===selectedCollection)?.title || 'General Collection';
  const facets = useMemo(()=>({
    categories:[...new Set(approvedProducts.map(p=>p.category))],
    fabrics:[...new Set(approvedProducts.map(p=>p.fabric))],
    motifs:[...new Set(approvedProducts.flatMap(p=>p.motifs))],
    colours:[...new Set(approvedProducts.map(p=>p.colour))],
    occasions:[...new Set(approvedProducts.map(p=>p.occasion))],
    ceiling:approvedProducts.reduce((n,p)=>Math.max(n,p.price),120000),
  }),[approvedProducts]);

  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  useEffect(() => {
    if (reduced || !bannerImgRef.current) return;
    const ctx = gsap.context(() => {
      gsap.to(bannerImgRef.current, {
        yPercent: 20,
        ease: 'none',
        scrollTrigger: {
          trigger: bannerImgRef.current.parentElement,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    });
    return () => ctx.revert();
  }, [reduced]);

  useEffect(() => {
    const fabricParam = searchParams.get('fabric');
    const colourParam = searchParams.get('colour');
    const occasionParam = searchParams.get('occasion');
    const tagParam = searchParams.get('tag');
    setFilters({
      ...DEFAULT_FILTERS,
      category: searchParams.get('category') || '',
      fabrics: fabricParam ? [fabricParam] : [],
      colours: colourParam ? [colourParam] : [],
      occasions: occasionParam ? [occasionParam] : [],
      onlyNew: tagParam === 'new',
      onlyBestSeller: tagParam === 'bestseller',
    });
  }, [searchParams]);

  const filteredProducts = useMemo(() => {
    const list = approvedProducts.filter((p) => {
      const price = calcDiscountedPrice(p.price, p.discount);
      if (filters.maxPrice && price>filters.maxPrice) return false;
      if (selectedCollection && p.collectionSlug!==selectedCollection) return false;
      if (filters.category && p.category!==filters.category) return false;
      if (filters.fabrics.length && !filters.fabrics.includes(p.fabric)) return false;
      if (filters.colours.length && !filters.colours.includes(p.colour)) return false;
      if (filters.designerId && p.designerId !== filters.designerId) return false;
      if (
        filters.motifs.length &&
        !filters.motifs.some((m) => p.motifs.some((pm) => pm.toLowerCase().includes(m.toLowerCase())))
      )
        return false;
      if (
        filters.occasions.length &&
        !filters.occasions.some((o) => p.occasion.toLowerCase().includes(o.toLowerCase()))
      )
        return false;
      if (filters.onlyNew && !p.isNewArrival) return false;
      if (filters.onlyBestSeller && !p.isBestSeller) return false;
      if (filters.inStockOnly && p.stock <= 0) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      const pa = calcDiscountedPrice(a.price, a.discount);
      const pb = calcDiscountedPrice(b.price, b.discount);
      if (sortBy === 'price-asc') return pa - pb;
      if (sortBy === 'price-desc') return pb - pa;
      if (sortBy === 'newest') return (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0);
      return (b.reviewCount || 0) - (a.reviewCount || 0);
    });
  }, [approvedProducts, filters, sortBy, selectedCollection]);

  return (
    <PageTransition pageTitle={title}>
      {/* Banner */}
      <section className="relative h-64 md:h-80 overflow-hidden bg-burgundy text-ivory flex items-center">
        <img
          ref={bannerImgRef}
          src="/images/pat-ivory-crimson.jpg"
          alt="General Collection"
          className="absolute inset-0 w-full h-[125%] -top-[12%] object-cover opacity-20 will-change-transform"
        />
        <ScrollReveal className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <p className="text-xs uppercase tracking-[0.26em] text-gold font-semibold">
            xipini Handloom Archive
          </p>
          <RevealText as="h1" className="font-display text-3xl md:text-5xl text-ivory mt-2">
            {title}
          </RevealText>
          <p className="font-editorial text-lg md:text-xl text-champagne mt-2 max-w-xl">
            Everyday poise and ceremonial classics in GI-tagged Muga, Nuni Pat, Ahimsa Eri, and Barpeta cotton.
          </p>
        </ScrollReveal>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 store-section">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-champagne">
          <p className="text-sm text-secondary">
            Showing <span className="font-semibold text-burgundy">{filteredProducts.length}</span> curated weaves
          </p>

          <div className="flex flex-wrap max-w-full items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2 border border-burgundy text-burgundy text-xs uppercase tracking-widest"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filters</span>
            </button>

            <select
              aria-label="Sort products" value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="max-w-full border border-champagne bg-white px-3.5 py-2 text-xs uppercase tracking-wider focus:outline-none focus:border-burgundy"
            >
              <option value="popularity">Sort: Popularity</option>
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="hidden lg:block lg:col-span-3 sticky top-24">
            <ProductFilters facets={facets}
              filters={filters}
              onChange={setFilters}
              onReset={() => setFilters(DEFAULT_FILTERS)}
              designers={approvedDesigners}
            />
          </div>

          <div className="lg:col-span-9">
            <ActiveFilterChips
              filters={filters}
              onChange={setFilters}
              designers={approvedDesigners}
            />
            {catalogLoading || catalogError ? <p role="status">{catalogError || 'Loading products...'}</p> : <ProductGrid
              products={filteredProducts}
              onReset={() => setFilters(DEFAULT_FILTERS)}
            />}
          </div>
        </div>
      </section>

      <Drawer
        isOpen={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        title="Filter Weaves"
        side="left"
      >
        <div className="p-4">
          <ProductFilters facets={facets}
            filters={filters}
            onChange={setFilters}
            onReset={() => setFilters(DEFAULT_FILTERS)}
            designers={approvedDesigners}
          />
        </div>
      </Drawer>
    </PageTransition>
  );
}
