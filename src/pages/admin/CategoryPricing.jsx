import React, { useState } from 'react';
import { formatINR } from '../../utils/formatters';

function PricingRow({row,group,catalog,base}) {
  const [value,setValue] = useState(row.markup_bps == null ? '' : String(row.markup_bps/100));
  const rate = value === '' ? null : Math.round(Number(value)*100);
  const inherited = group === 'categories' && rate === null;
  const valid = rate === null || (rate >= 0 && rate <= 100000);
  const price = Math.round(base * (10000 + (rate ?? 0)) / 10000);
  function save(event) {
    event.preventDefault();
    if (valid) catalog.change('/product/markup/'+group+'/'+row.id,'PATCH',
      {markup_bps:rate},row.name+' pricing saved');
  }
  return (
    <form onSubmit={save} className="grid grid-cols-2 lg:grid-cols-[2fr_1fr_1.5fr_auto] gap-3 items-center border-t border-champagne py-4">
      <div className="col-span-2 lg:col-span-1">
        <h4 className="font-medium text-burgundy">{row.name}</h4>
        <p className="text-xs text-secondary">{row.active ? '' : 'Inactive · '}
          {row.markup_bps == null ? (group==='categories' ? 'Uses collection rate' : 'No markup') : 'Saved +'+row.markup_bps/100+'%'}</p>
      </div>
      <label className="relative">
        <span className="sr-only">{row.name} markup percentage</span>
        <input type="number" min="0" max="1000" step="0.01" placeholder={group==='categories'?'Inherit':'0'}
          className="w-full min-w-0 border border-champagne p-2 pr-7 bg-ivory" value={value}
          onChange={e=>setValue(e.target.value)} />
        <span className="absolute right-2 top-2 text-secondary">%</span>
      </label>
      <output className="text-sm text-burgundy">{!valid ? 'Check percentage' : inherited ? 'Collection rate' :
        <>{formatINR(price)} <small className="block text-secondary">+{formatINR(price-base)} markup</small></>}</output>
      <button className="col-span-2 lg:col-span-1 bg-burgundy text-ivory px-5 py-3 text-sm disabled:opacity-40"
        disabled={catalog.busy || !valid || rate === row.markup_bps}>Save</button>
    </form>
  );
}

export function CategoryPricing({catalog}) {
  const [base,setBase] = useState('1000');
  return (
    <section className="space-y-5">
      <h2 className="font-display text-3xl text-burgundy">Category Pricing</h2>
      <p className="text-sm max-w-2xl">Set a collection markup or override it for a category. Xipini keeps the markup. Designer commission uses the original merchandise amount. Product discounts apply after markup.</p>
      <label className="flex flex-wrap gap-3 items-center text-sm text-burgundy">
        Preview designer price (₹)
        <input type="number" min="1" max="100000000" value={base} onChange={e=>setBase(e.target.value)}
          className="border border-champagne p-2 w-40"/>
        <span className="text-secondary">Preview only · Before discounts</span>
      </label>
      {!catalog.options && !catalog.error && <p>Loading prices…</p>}
      {catalog.options && ['collections','categories'].map(group=>(
        <div key={group} className="bg-white border border-champagne px-4 sm:px-6 pt-5">
          <h3 className="font-display text-2xl text-burgundy">{group==='collections'?'Collection markups':'Category overrides'}</h3>
          <p className="text-sm text-secondary mt-1 mb-4">{group==='collections'?
            'Clear a rate and save to remove the markup.' :
            'Leave blank to use the collection rate. Enter 0 to disable markup for a category.'}</p>
          {catalog.options[group].map(row=><PricingRow key={row.id+'-'+row.markup_bps} row={row} group={group}
            catalog={catalog} base={Math.max(0,Number(base))}/>)}
        </div>
      ))}
    </section>
  );
}
