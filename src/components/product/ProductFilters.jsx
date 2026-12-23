import React from 'react';
import { X } from 'lucide-react';
import { formatINR } from '../../utils/formatters';

export function ProductFilters({
  filters,
  onChange,
  onReset,
  designers = [],
  facets = {},
}) {
  const toggleArray = (key, value) => {
    const current = filters[key] || [];
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    onChange({ ...filters, [key]: next });
  };

  const fabrics = facets.fabrics || ['Muga Silk', 'Pat Silk', 'Eri Silk', 'Cotton', 'Silk'];
  const colours = facets.colours || ['Golden', 'Ivory', 'Maroon', 'Green', 'Champagne', 'Royal Blue', 'Traditional Red', 'Pink'];
  const motifs = facets.motifs || ['Kingkhap', 'Kolka', 'Phool', 'Jaapi', 'Kopou Phool', 'Gamusa Border'];
  const occasions = facets.occasions || ['Everyday', 'Festive', 'Wedding', 'Reception', 'Bihu', 'Ceremonial'];

  return (
    <aside className="space-y-6 bg-white border border-champagne/80 p-5">
      <div className="flex items-center justify-between pb-3 border-b border-champagne/70">
        <h3 className="font-display text-lg text-burgundy">Refine Weaves</h3>
        <button
          type="button"
          onClick={onReset}
          className="text-xs uppercase tracking-wider text-muted hover:text-burgundy underline"
        >
          Reset
        </button>
      </div>

      {/* Price Range */}
      <div>
        <div className="flex justify-between text-xs font-medium uppercase tracking-wider text-charcoal mb-2">
          <span>Max Price</span>
          <span className="text-burgundy">{formatINR(filters.maxPrice || facets.ceiling || 120000)}</span>
        </div>
        <input
          type="range"
          min={1}
          max={facets.ceiling || 120000}
          step={1}
          value={filters.maxPrice || facets.ceiling || 120000}
          onChange={(e) => onChange({ ...filters, maxPrice: Number(e.target.value) })}
          className="w-full accent-burgundy"
        />
      </div>

      {/* Quick Toggles */}
      <div className="space-y-2 border-t border-champagne/60 pt-4">
        <p className="text-xs uppercase tracking-wider font-semibold text-charcoal">Highlights</p>
        {[
          { key: 'onlyNew', label: 'New Arrivals' },
          { key: 'onlyBestSeller', label: 'Best Sellers' },
          { key: 'inStockOnly', label: 'In Stock Only' },
        ].map((item) => (
          <label key={item.key} className="flex items-center gap-2.5 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(filters[item.key])}
              onChange={(e) => onChange({ ...filters, [item.key]: e.target.checked })}
              className="accent-burgundy w-4 h-4"
            />
            <span>{item.label}</span>
          </label>
        ))}
      </div>

      {facets.categories?.length > 0 && <label className="block text-sm">Category
        <select className="block w-full mt-2 bg-ivory p-2 border border-champagne" value={filters.category || ''}
          onChange={e=>onChange({...filters,category:e.target.value})}>
          <option value="">All categories</option>
          {facets.categories.map(c=><option key={c}>{c}</option>)}
        </select>
      </label>}
      {/* Fabric */}
      <div className="space-y-2 border-t border-champagne/60 pt-4">
        <p className="text-xs uppercase tracking-wider font-semibold text-charcoal">Fabric</p>
        {fabrics.map((fab) => (
          <label key={fab} className="flex items-center gap-2.5 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={(filters.fabrics || []).includes(fab)}
              onChange={() => toggleArray('fabrics', fab)}
              className="accent-burgundy w-4 h-4"
            />
            <span>{fab}</span>
          </label>
        ))}
      </div>

      {/* Designer */}
      <div className="space-y-2 border-t border-champagne/60 pt-4">
        <p className="text-xs uppercase tracking-wider font-semibold text-charcoal">Designer</p>
        <select
          value={filters.designerId || ''}
          onChange={(e) => onChange({ ...filters, designerId: e.target.value })}
          className="w-full border border-champagne bg-ivory/50 px-3 py-2 text-sm focus:outline-none focus:border-burgundy"
        >
          <option value="">All Assamese Designers</option>
          {designers.map((d) => (
            <option key={d.id} value={d.id}>
              {d.labelName} ({d.city})
            </option>
          ))}
        </select>
      </div>

      {/* Colour */}
      <div className="space-y-2 border-t border-champagne/60 pt-4">
        <p className="text-xs uppercase tracking-wider font-semibold text-charcoal">Colour</p>
        <div className="flex flex-wrap gap-1.5">
          {colours.map((col) => {
            const active = (filters.colours || []).includes(col);
            return (
              <button
                key={col}
                type="button"
                onClick={() => toggleArray('colours', col)}
                className={`px-2.5 py-1 text-xs border transition-colors ${
                  active
                    ? 'bg-burgundy text-ivory border-burgundy'
                    : 'bg-ivory/70 text-charcoal border-champagne hover:border-burgundy'
                }`}
              >
                {col}
              </button>
            );
          })}
        </div>
      </div>

      {/* Motifs */}
      <div className="space-y-2 border-t border-champagne/60 pt-4">
        <p className="text-xs uppercase tracking-wider font-semibold text-charcoal">Motifs</p>
        <div className="flex flex-wrap gap-1.5">
          {motifs.map((m) => {
            const active = (filters.motifs || []).includes(m);
            return (
              <button
                key={m}
                type="button"
                onClick={() => toggleArray('motifs', m)}
                className={`px-2.5 py-1 text-xs border transition-colors ${
                  active
                    ? 'bg-gold text-charcoal border-gold font-medium'
                    : 'bg-ivory/70 text-charcoal border-champagne hover:border-gold'
                }`}
              >
                {m}
              </button>
            );
          })}
        </div>
      </div>

      {/* Occasion */}
      <div className="space-y-2 border-t border-champagne/60 pt-4">
        <p className="text-xs uppercase tracking-wider font-semibold text-charcoal">Occasion</p>
        <div className="flex flex-wrap gap-1.5">
          {occasions.map((occ) => {
            const active = (filters.occasions || []).includes(occ);
            return (
              <button
                key={occ}
                type="button"
                onClick={() => toggleArray('occasions', occ)}
                className={`px-2.5 py-1 text-xs border transition-colors ${
                  active
                    ? 'bg-burgundy text-ivory border-burgundy'
                    : 'bg-ivory/70 text-charcoal border-champagne hover:border-burgundy'
                }`}
              >
                {occ}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}

export function ActiveFilterChips({ filters, onChange, designers = [] }) {
  const chips = [];
  (filters.fabrics || []).forEach((f) =>
    chips.push({ label: f, clear: () => onChange({ ...filters, fabrics: filters.fabrics.filter((x) => x !== f) }) })
  );
  (filters.colours || []).forEach((c) =>
    chips.push({ label: c, clear: () => onChange({ ...filters, colours: filters.colours.filter((x) => x !== c) }) })
  );
  (filters.motifs || []).forEach((m) =>
    chips.push({ label: `Motif: ${m}`, clear: () => onChange({ ...filters, motifs: filters.motifs.filter((x) => x !== m) }) })
  );
  (filters.occasions || []).forEach((o) =>
    chips.push({ label: o, clear: () => onChange({ ...filters, occasions: filters.occasions.filter((x) => x !== o) }) })
  );
  if (filters.designerId) {
    const d = designers.find((x) => x.id === filters.designerId);
    chips.push({ label: d?.labelName || 'Designer', clear: () => onChange({ ...filters, designerId: '' }) });
  }
  if (filters.onlyNew) chips.push({ label: 'New Arrivals', clear: () => onChange({ ...filters, onlyNew: false }) });
  if (filters.onlyBestSeller) chips.push({ label: 'Best Sellers', clear: () => onChange({ ...filters, onlyBestSeller: false }) });

  if (!chips.length) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 mb-5">
      {chips.map((ch) => (
        <button
          key={ch.label}
          type="button"
          onClick={ch.clear}
          className="inline-flex items-center gap-1.5 px-3 py-1 bg-beige border border-gold/50 text-xs text-burgundy hover:bg-burgundy hover:text-ivory transition-colors"
        >
          <span>{ch.label}</span>
          <X className="w-3 h-3" />
        </button>
      ))}
    </div>
  );
}
