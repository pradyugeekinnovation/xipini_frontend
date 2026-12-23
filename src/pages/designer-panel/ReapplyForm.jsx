import React, { useState } from 'react';
import { ApplicationDocuments } from '../../components/designer/ApplicationDocuments';
import { api } from '../../utils/api';
import toast from 'react-hot-toast';

export function ReapplyForm({ designer }) {
  const [open, setOpen] = useState(false);
  const [files, setFiles] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const button = 'bg-burgundy text-ivory px-5 py-3 text-xs uppercase tracking-wider disabled:opacity-50';
  if (!open) return <button type="button" onClick={() => setOpen(true)} className={button}>Update application</button>;

  async function submit(e) {
    e.preventDefault();
    setError('');
    const form = new FormData(e.currentTarget);
    if (!files.photo || !files.signature || !files.proof) return setError('Attach all three documents.');
    for (const [key,file] of Object.entries(files)) form.set(key,file);
    if (!form.get('portfolio')?.size) form.delete('portfolio');
    form.set('applicationId', designer.applicationId);
    setBusy(true);
    try {
      await api('/designer/reapply', { method: 'POST', body: form });
      window.dispatchEvent(new Event('session-changed'));
      toast.success('Application submitted for review');
      setOpen(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return <form onSubmit={submit} className="text-left space-y-4 text-sm">
    <label className="block">Specialisation
      <input className="block w-full border p-2" name="specialisation" defaultValue={designer.specialisation} required maxLength={191} />
    </label>
    <label className="block">Studio story
      <textarea className="block w-full border p-2" name="bio" rows={4} defaultValue={designer.bio} required maxLength={8000} />
    </label>
    <label className="block">Replacement public portfolio (optional)
      <input className="block w-full my-2" type="file" name="portfolio" multiple accept="image/png,image/jpeg,image/webp" />
      <span className="text-xs">This replaces the previous portfolio. Attach up to 10 images, 5 MB each.</span>
    </label>
    <ApplicationDocuments files={files} setFiles={setFiles} />
    {error && <p role="alert" className="text-rose-700">{error}</p>}
    <button className={button} disabled={busy}>{busy ? 'Sending...' : 'Resubmit application'}</button>
  </form>;
}
