import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageTransition } from '../../components/animations/PageTransition';
import { CustomisePage } from './CustomisePage';
import { CheckCircle, UploadCloud } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';

const field = 'block w-full mt-2 border border-champagne bg-white px-3 py-3 text-sm text-charcoal focus:outline-burgundy';

async function prepareSample(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 ** 2)
    throw new Error('Choose a JPG, PNG or WebP image up to 5 MB.');
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) throw new Error('This image could not be opened. Choose another sample.');
  const canvas = document.createElement('canvas');
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.82);
}

export function CustomDesignPage() {
  const [params] = useSearchParams();
  const request = params.get('mode') === 'request';
  const studioParams = new URLSearchParams(params);
  studioParams.delete('mode');
  const requestParams = new URLSearchParams(studioParams);
  requestParams.set('mode', 'request');

  return (
    <PageTransition pageTitle="Custom Design">
      <nav aria-label="Custom design options" className="flex justify-center bg-ivory border-b border-champagne">
        {[[studioParams, '3D Design Studio', !request], [requestParams, 'Request a Designer', request]].map(([query, label, selected]) => (
          <Link key={label} to={{ search: query.toString() }} aria-current={selected ? 'page' : undefined}
            className={`px-4 sm:px-8 py-4 text-sm sm:text-base border-b-2 text-burgundy ${selected ? 'border-gold font-semibold' : 'border-transparent hover:border-champagne'}`}>
            {label}
          </Link>
        ))}
      </nav>
      <CustomisePage key={studioParams.toString()} active={!request} />
      <div hidden={!request}>
        <DesignerRequest />
      </div>
    </PageTransition>
  );
}

function DesignerRequest() {
  const { publicStudios:approvedDesigners, catalogOptions,submitCustomRequest } = useStore();
  const materials=(catalogOptions?.fabrics||[]).map(f=>f.name);
  const [query]=useSearchParams();
  const { user } = useAuth();
  const customer = user?.role === 'customer' ? user : null;
  const [sample, setSample] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  async function upload(event) {
    const file = event.target.files[0];
    if (!file) return;
    event.target.value = '';
    setBusy(true);
    setError('');
    setSample('');
    try {
      setSample(await prepareSample(file));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const designer = approvedDesigners.find(d => d.id === data.get('designer'));
    if (!designer) return setError('Select an available designer.');
    const instructions = data.get('notes').trim();
    if (!sample && !instructions) return setError('Add a sample or a note describing your design.');
    try {
      setBusy(true);
      const saved=await submitCustomRequest({
        kind: 'brief', customerId: customer?.id, customerName: data.get('name').trim(),
        email: data.get('email').trim(), assignedDesignerId: designer.id,
        assignedDesignerName: designer.labelName, fabric: data.get('fabric'), instructions, sample,
      });
      if(!saved)return;
      setReceipt(saved);
      setSample('');
      setError('');
    } catch {
      setError('Could not upload your sample. Please retry.');
    }finally{setBusy(false);}
  }

  if (receipt) return (
    <section className="mx-auto max-w-xl py-24 px-6 text-center space-y-5 text-burgundy">
      <CheckCircle className="mx-auto" size={40} />
      <h1 className="font-display text-4xl">Design request saved</h1>
      <p>{receipt.id} · {receipt.fabric} · {receipt.assignedDesignerName}</p>
      <p className="text-sm">Track your request in Custom Designs on your dashboard.</p>
      <button className="underline" onClick={() => setReceipt(null)}>Start another design</button>
    </section>
  );

  return (
    <section className="max-w-5xl mx-auto px-5 py-12 text-burgundy">
      <h1 className="font-display text-4xl md:text-5xl text-center">Request a Designer</h1>
      <p className="mt-3 mb-9 text-center text-secondary">Choose a designer and fabric, then share a sample or describe your idea.</p>
      <form onSubmit={submit} className="grid md:grid-cols-2 gap-8 bg-white border border-champagne p-5 md:p-9">
        <div className="space-y-5">
          <label className="block">Designer
            <select name="designer" required className={field} defaultValue="">
              <option value="" disabled>Choose a designer</option>
              {approvedDesigners.map(d => <option key={d.id} value={d.id}>{d.labelName}</option>)}
            </select>
          </label>
          <fieldset>
            <legend className="mb-2">Material</legend>
            <div className="grid grid-cols-2 gap-2">
              {materials.map(name => (
                <label key={name} className="cursor-pointer">
                  <input className="peer sr-only" type="radio" name="fabric" value={name} defaultChecked={query.get("fabric")===name} required />
                  <span className="block border border-champagne p-3 text-center text-sm peer-focus-visible:ring-2 peer-checked:bg-burgundy peer-checked:text-white">{name}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="block">Your name
            <input className={field} name="name" autoComplete="name" required pattern=".*\S.*" key={customer?.id||'visitor'} defaultValue={customer?.name} maxLength={100} />
          </label>
          <label className="block">Email
            <input className={field} name="email" autoComplete="email" type="email" required key={customer?.id||'visitor'} defaultValue={customer?.email} />
          </label>
        </div>
        <div className="space-y-5">
          <label className="block cursor-pointer">Design sample
            <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={upload} className="sr-only peer" />
            <span className="mt-2 flex flex-col items-center justify-center gap-2 min-h-40 bg-ivory border border-dashed border-gold p-4 text-sm peer-focus-visible:ring-2">
              {sample ? <img src={sample} alt="Design sample preview" className="h-36 object-contain" /> : <UploadCloud size={30} />}
              {busy ? 'Preparing image…' : sample ? 'Replace sample' : 'Upload a sample'}
              <span className="text-xs text-secondary">JPG, PNG or WebP · Up to 5 MB</span>
            </span>
          </label>
          {sample && <button type="button" className="underline text-sm" onClick={() => setSample('')}>Remove sample</button>}
          <label className="block">Note for the designer
            <textarea className={field} name="notes" rows={4} maxLength={2000} placeholder="Describe colours, motifs, borders or details from your sample." />
          </label>
          {error && <p role="alert" className="text-red-700 text-sm">{error}</p>}
          {!approvedDesigners.length && <p>No designers are available right now.</p>}
          <p className="text-xs text-secondary">{customer?'Your request will be shared with the designer and the admin team.':<Link to="/login" className="underline">Sign in as a customer to submit your request</Link>}</p>
          <button disabled={busy || !customer || !approvedDesigners.length} className="w-full bg-burgundy text-ivory py-4 disabled:opacity-50">Submit design request</button>
        </div>
      </form>
    </section>
  );
}
