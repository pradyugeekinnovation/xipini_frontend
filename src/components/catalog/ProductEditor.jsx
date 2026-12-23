import React, { useState } from 'react';
import { ImageUploader } from '../common/ImageUploader';
import { formatINR } from '../../utils/formatters';
import { grossForNet } from '../../data/market';
import { api, apiBase } from '../../utils/api';

const field = 'block w-full mt-1.5 px-3 py-2.5 border border-champagne bg-white text-sm text-charcoal focus:outline-burgundy';
const selects = [
  ['collection','collections','Collection'],['category','categories','Category'],
  ['fabric','fabrics','Fabric'],['colour','colours','Primary colour'],
  ['weavingStyle','weaving_styles','Weaving technique'],['occasion','occasions','Occasion'],
];

export function ProductEditor({ product, catalog, onDone, designer }) {
  const { options } = catalog;
  const [images,setImages] = useState(product?.images || []);
  const [price,setPrice] = useState(product?.price ?? '');
  const [discount,setDiscount] = useState(product?.discount ?? 0);
  const [error,setError] = useState('');
  const [saving,setSaving] = useState(false);
  if (!options) return <p role="status">Loading catalog...</p>;
  const freight = options.shipping;
  const net = Math.round(price*(100-discount)/100)-freight;
  const rate = designer?.commissionRate ?? 0;

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const draft = event.nativeEvent.submitter?.value==='draft';
    const details = Object.fromEntries(form);
    details.draft = draft;
    details.motifs = form.getAll('motifs');
    details.customisable = form.has('customisable');
    for (const k of ['price','discount','stock','productionDays']) details[k] = Number(details[k]);
    if (product) {
      details.revision = product.revision;
      details.stockVersion = product.stockVersion;
      for (const flag of ['isFeatured','isNewArrival','isBestSeller']) details[flag] = product[flag];
    }
    if (saving) return;
    if (!images.length) return setError('Select at least one photograph.');
    if (net<=0) return setError('Discounted price must exceed delivery allowance.');
    setSaving(true);
    setError('');
    try {
      const data = new FormData();
      data.append('details',JSON.stringify(details));
      for (const url of images) {
        let image;
        if (url.startsWith(apiBase+'/product/')) image = await api(url.slice(apiBase.length),{file:true});
        else {
          const response = await fetch(url);
          if (!response.ok) throw new Error('Photograph unavailable. Please select another image.');
          image = await response.blob();
        }
        if (!['image/jpeg','image/png','image/webp'].includes(image.type) || image.size>5242880)
          throw new Error('Use JPG, PNG or WebP photographs up to 5 MB each.');
        data.append('images',image,'design');
      }
      const ok = await catalog.change(product ? '/product/'+product.id : '/product',product?'PUT':'POST',data,
        draft ? 'Draft saved' : designer ? 'Design submitted for review' : 'House product published');
      if (ok) onDone();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return <form onSubmit={submit} className="space-y-5 text-sm text-burgundy">
    {designer && <div>
      <h2 className="font-display text-2xl">{product ? 'Edit Design' : 'Upload New Design'}</h2>
      <p className="text-xs text-secondary mt-1">{product?.live ?
        'The current version stays live during review. Stock changes take effect immediately.' :
        'Submit for admin review to publish this design.'}</p>
    </div>}
    <ImageUploader images={images} onChange={setImages} label="Design photography (up to 5 MB each)" />
    <label className="block">Design name<input required name="name" maxLength={191} defaultValue={product?.name} className={field} /></label>
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {selects.map(([name,group,title])=><label key={name}>{title}
        <select name={name} required defaultValue={product?.selections[name] || ''} className={field}>
          <option value="" disabled>Select {title.toLowerCase()}</option>
          {options[group].filter(item=>item.active).map(item=><option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>)}
    </div>
    <fieldset>
      <legend className="mb-2">Motifs</legend>
      <div className="flex flex-wrap gap-3">{options.motifs.filter(m=>m.active).map(m=>
        <label key={m.id}><input type="checkbox" name="motifs" value={m.id} className="accent-burgundy"
          defaultChecked={product?.selections.motifs.includes(m.id)} /> {m.name}</label>)}</div>
    </fieldset>
    <label className="block">Design story and description
      <textarea name="description" rows={3} maxLength={8000} defaultValue={product?.description} className={field} />
    </label>
    <div className="grid sm:grid-cols-2 gap-4">
      <label>Craftsmanship<input name="craftsmanship" maxLength={3000} defaultValue={product?.craftsmanship} className={field} /></label>
      <label>Care instructions<input name="careInstructions" maxLength={3000} defaultValue={product?.careInstructions ?? 'Dry clean only.'} className={field} /></label>
      <label>Delivered price (INR)<input required name="price" type="number" min="1" max="100000000" value={price} onChange={e=>setPrice(e.target.value)} className={field} /></label>
      <label>Discount (%)<input required name="discount" type="number" min="0" max="99" value={discount} onChange={e=>setDiscount(e.target.value)} className={field} /></label>
      <label>Available stock<input required name="stock" type="number" min="0" max="1000000" defaultValue={product?.stock ?? 1} className={field} /></label>
      <label>Production days<input required name="productionDays" type="number" min="0" max="365" defaultValue={product?.productionDays ?? 14} className={field} /></label>
    </div>
    <div className="bg-ivory p-4 text-xs space-y-2">
      <p>Merchandise {formatINR(Math.max(0,net))} + delivery {formatINR(freight)}</p>
      {designer && <>
        <p>Commission {rate}% &middot; Estimated proceeds {formatINR(Math.max(0,net)*(1-rate/100))}</p>
        <label>Calculate price from desired net (INR)
          <input type="number" min="1" className="ml-2 border p-2 w-32" onChange={e=>{
            if (+e.target.value>0) {setDiscount(0);setPrice(Math.ceil(grossForNet(+e.target.value*100,rate)/100)+freight);}
          }} />
        </label>
      </>}
    </div>
    <label className="block"><input type="checkbox" name="customisable" defaultChecked={product?.customisable ?? true} /> Allow customisation</label>
    {error && <p className="text-rose-700" role="alert">{error}</p>}
    <div className="flex flex-wrap gap-3">
      <button disabled={saving} className="bg-burgundy text-white px-5 py-3 disabled:opacity-50">
        {designer ? 'Submit for Approval' : 'Publish House Product'}
      </button>
      {designer && <button value="draft" disabled={saving} className="border border-burgundy px-5 py-3">Save as Draft</button>}
    </div>
  </form>;
}
