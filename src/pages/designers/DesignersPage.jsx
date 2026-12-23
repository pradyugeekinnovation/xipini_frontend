import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { PageTransition } from '../../components/animations/PageTransition';
import { RevealText } from '../../components/animations/RevealText';
import { ScrollReveal, ScrollStaggerGrid } from '../../components/animations/ScrollReveal';
import { DesignerCard } from '../../components/designer/DesignerCard';

export function DesignersPage() {
  const { approvedDesigners } = useStore();
  const [type,setType]=useState('All');
  const [query, setQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('All');
  const [specFilter, setSpecFilter] = useState('All');
  const [sortBy, setSortBy] = useState('popular');

  const cities = useMemo(
    () => ['All', ...new Set(approvedDesigners.map((d) => d.city))],
    [approvedDesigners]
  );

  const specialisations = useMemo(
    () => ['All', 'Muga', 'Pat', 'Bridal', 'Eri', 'Bihu', 'Cotton'],
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = approvedDesigners.filter((d) => {
      if (
        q &&
        !d.labelName.toLowerCase().includes(q) &&
        !d.name.toLowerCase().includes(q) &&
        !d.city.toLowerCase().includes(q) &&
        !d.specialisation.toLowerCase().includes(q)
      ) {
        return false;
      }
      if(type!=='All' && type!==d.sellerType) return false;
      if (cityFilter !== 'All' && d.city !== cityFilter) return false;
      if (
        specFilter !== 'All' &&
        !d.specialisation.toLowerCase().includes(specFilter.toLowerCase())
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.labelName.localeCompare(b.labelName);
      if (sortBy === 'newest') return new Date(b.joinedDate) - new Date(a.joinedDate);
      return (b.followers || 0) - (a.followers || 0);
    });
  }, [approvedDesigners, query, type, cityFilter, specFilter, sortBy]);

  return (
    <PageTransition pageTitle="Assamese Designers">
      <section className="relative store-section bg-burgundy text-ivory overflow-hidden">
        <img
          src="/images/weaver-loom.jpg"
          alt="Assamese Master Weavers"
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs uppercase tracking-[0.26em] text-gold font-semibold">
              Assam &middot; Fictional studios
            </p>
            <RevealText as="h1" className="font-display text-4xl md:text-5xl text-ivory">
              The Hands Behind the Heritage.
            </RevealText>
            <p className="font-editorial text-xl text-champagne">
              Discover verified weaving houses and independent textile studios across Assam.
            </p>
          </div>
          <Link
            to="/designer/register"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gold text-charcoal text-xs uppercase tracking-widest font-semibold hover:bg-ivory transition-colors shrink-0"
          >
            <span>Become a Designer / Sell with xipini</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 store-section">
        {/* Search & Filter Bar */}
        <div className="bg-white border border-champagne p-4 mb-5 grid md:grid-cols-3 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-muted absolute left-3 top-3" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search designer, label, city..."
              className="w-full pl-9 pr-3 py-2 border border-champagne text-sm focus:outline-none focus:border-burgundy"
            />
          </div>

          <select aria-label="Seller type" className="bg-ivory border border-champagne px-3 py-3 text-sm" value={type} onChange={e=>setType(e.target.value)}>{["All","Independent Designer","Boutique","Weaver / Artisan"].map(t=><option key={t} value={t}>{t==="All"?"All seller types":t}</option>)}</select>
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="border border-champagne px-3 py-2 text-sm bg-white focus:outline-none focus:border-burgundy"
          >
            {cities.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Assam Cities' : c}
              </option>
            ))}
          </select>

          <select
            value={specFilter}
            onChange={(e) => setSpecFilter(e.target.value)}
            className="border border-champagne px-3 py-2 text-sm bg-white focus:outline-none focus:border-burgundy"
          >
            {specialisations.map((s) => (
              <option key={s} value={s}>
                {s === 'All' ? 'All Specialisations' : `${s} Specialists`}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border border-champagne px-3 py-2 text-sm bg-white focus:outline-none focus:border-burgundy"
          >
            <option value="popular">Sort: Popularity</option>
            <option value="newest">Sort: Newest Ateliers</option>
            <option value="name">Sort: Label A–Z</option>
          </select>
        </div>

        <ScrollStaggerGrid stagger={0.08} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((des) => (
            <div key={des.id} data-gsap-item>
              <DesignerCard designer={des} />
            </div>
          ))}
        </ScrollStaggerGrid>
      </section>
    </PageTransition>
  );
}
