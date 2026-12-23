import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { formatINR } from '../../utils/formatters';

export const optionLabels = {
  categories:'Categories',collections:'Collections',fabrics:'Fabrics',colours:'Colours',
  motifs:'Motifs',occasions:'Occasions',weaving_styles:'Weaving styles',
};
const field = 'block w-full border border-champagne p-2.5 bg-white mt-1 text-charcoal';
const button = 'px-4 py-2.5 bg-burgundy text-white disabled:opacity-50 text-sm';

export function CatalogOptions({ group, catalog }) {
  const [item,setItem] = useState(null);
  const rows = catalog.options?.[group] || [];
  async function save(value) {
    const data = {name:value.name,description:value.description || '',active:value.active};
    if (group==='colours') data.hex = value.hex_code || '#ffffff';
    const ok = await catalog.change('/product/options/'+group+(value.id?'/'+value.id:''),
      value.id?'PATCH':'POST',data,'Catalog updated');
    if (ok) setItem(null);
  }
  return <section className="space-y-5 text-sm text-burgundy">
    <div className="flex justify-between items-center">
      <h2 className="font-display text-2xl">{optionLabels[group]} ({rows.length})</h2>
      <button className={button} onClick={()=>setItem({name:'',active:true})}>Add new</button>
    </div>
    <p className="text-xs text-secondary">Disabling an option hides its products from the storefront until it is enabled again.</p>
    <div className="bg-white border border-champagne divide-y divide-champagne">
      {rows.map(row=><div key={row.id} className="flex gap-4 p-4 items-center flex-wrap">
        {row.hex_code && <span className="w-8 h-8 border border-champagne" style={{backgroundColor:row.hex_code}} />}
        <div className="flex-1 min-w-32 break-words">
          <strong>{row.name}</strong>
          <p className="text-xs text-secondary">{row.description}</p>
        </div>
        <button className="underline" disabled={catalog.busy} onClick={()=>setItem(row)}>Edit</button>
        <button className="px-3 py-2 border border-champagne" disabled={catalog.busy}
          onClick={()=>save({...row,active:!row.active})}>{row.active?'Disable':'Enable'}</button>
      </div>)}
    </div>
    <Modal isOpen={Boolean(item)} onClose={()=>setItem(null)} title={optionLabels[group]}>
      {item && <form className="space-y-4" onSubmit={e=>{e.preventDefault();save(item);}}>
        <label className="block">Name<input required maxLength={191} className={field} value={item.name} onChange={e=>setItem({...item,name:e.target.value})}/></label>
        <label className="block">Description<textarea maxLength={2000} className={field} value={item.description || ''} onChange={e=>setItem({...item,description:e.target.value})}/></label>
        {group==='colours' && <label className="block">Colour swatch <input type="color" value={item.hex_code || '#ffffff'} onChange={e=>setItem({...item,hex_code:e.target.value})}/></label>}
        <button className={button} disabled={catalog.busy}>Save</button>
      </form>}
    </Modal>
  </section>;
}

export function ProductReview({ product:p, close, catalog }) {
  const [collection,setCollection] = useState(p.selections.collection);
  const [price,setPrice] = useState(p.price);
  const [discount,setDiscount] = useState(p.discount);
  const [feedback,setFeedback] = useState('');
  const [flags,setFlags] = useState({isFeatured:p.isFeatured,isNewArrival:p.isNewArrival,isBestSeller:p.isBestSeller});
  const [error,setError] = useState('');
  const approved = p.approvalStatus==='Approved';
  const pending = ['Submitted','Under Review'].includes(p.approvalStatus);
  async function decide(action) {
    const body = {revision:p.revision,action,feedback};
    if (['changes','reject'].includes(action) && !feedback.trim()) return setError('Add feedback for the designer.');
    if (['approve','price'].includes(action)) {
      if (!price || discount==='' || !Number.isInteger(+price) || !Number.isInteger(+discount) ||
          discount<0 || discount>99 || Math.round(price*(100-discount)/100)<=catalog.options.shipping)
        return setError('Use whole numbers and a discounted price above the delivery allowance.');
      Object.assign(body,flags,{collection,price:+price,discount:+discount});
    }
    if (await catalog.change('/product/'+p.id+'/review','PATCH',body,'Product updated')) close();
  }
  return <Modal isOpen onClose={close} title={p.name} subtitle={p.designerName+' / '+p.approvalStatus}>
    <div className="space-y-4 text-sm">
      <div className="flex gap-3 overflow-x-auto">
        {p.images.map(src=><a key={src} href={src} target="_blank" rel="noreferrer" className="shrink-0">
          <img src={src} alt={p.name} className="w-28 h-36 object-cover" /></a>)}
      </div>
      <p className="font-medium">{[p.category,p.fabric,p.colour,p.weavingStyle,p.occasion,...p.motifs].join(' / ')}</p>
      <p className="whitespace-pre-wrap">{p.description}</p>
      <p>{p.craftsmanship} {p.careInstructions}</p>
      <p>{p.stock} available &middot; {p.productionDays} production days &middot; {p.customisable?'Customisable':'Standard design'}</p>
      {p.live && !approved && <p className="text-burgundy">The previous approved version remains live.</p>}
      {p.adminFeedback && <p>Previous feedback &mdash; {p.adminFeedback}</p>}
      {(pending || approved) && <>
        <div className="grid sm:grid-cols-3 gap-3">
          <label>Collection<select value={collection} className={field} onChange={e=>setCollection(e.target.value)}>
            {catalog.options.collections.map(c=><option key={c.id} value={c.id} disabled={!c.active}>{c.name}</option>)}
          </select></label>
          <label>Final price (INR)<input className={field} type="number" min="1" value={price} onChange={e=>setPrice(e.target.value)}/></label>
          <label>Discount (%)<input className={field} type="number" min="0" max="99" value={discount} onChange={e=>setDiscount(e.target.value)}/></label>
        </div>
        <p>Customer pays {formatINR(Math.round(price*(100-discount)/100))}</p>
        <div className="flex flex-wrap gap-4">
          {Object.entries({isFeatured:'Featured',isNewArrival:'New arrival',isBestSeller:'Best seller'}).map(([key,label])=>
            <label key={key}><input type="checkbox" checked={flags[key]} onChange={e=>setFlags({...flags,[key]:e.target.checked})}/> {label}</label>)}
        </div>
        <label className="block">Feedback<textarea maxLength={2000} className={field} value={feedback} onChange={e=>setFeedback(e.target.value)}/></label>
        {error && <p role="alert" className="text-rose-700">{error}</p>}
        <div className="flex gap-2 flex-wrap">
          <button disabled={catalog.busy} className={button} onClick={()=>decide(approved?'price':'approve')}>{approved?'Save pricing and placement':'Approve & Publish Live'}</button>
          {pending && <>
            {p.approvalStatus==='Submitted' && <button disabled={catalog.busy} className="p-2 border" onClick={()=>decide('review')}>Start review</button>}
            <button disabled={catalog.busy} className="p-2 border" onClick={()=>decide('changes')}>Request changes</button>
            <button disabled={catalog.busy} className="p-2 text-rose-800 border" onClick={()=>decide('reject')}>Reject</button>
          </>}
        </div>
      </>}
    </div>
  </Modal>;
}
