import React, { useEffect, useRef, useState } from 'react';
import { Camera, Contact, PenLine, Upload, FileText, Trash2 } from 'lucide-react';

const fields = [
  { key: 'photo', label: 'Designer photo', icon: Camera },
  { key: 'proof', label: 'ID proof', icon: Contact },
  { key: 'signature', label: 'Signature', icon: PenLine },
];

function FilePreview({ file, label }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  if (!url) return null;
  const pdf = file.type === 'application/pdf';
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" aria-label={'Preview ' + label}
      className="flex h-20 w-20 shrink-0 items-center justify-center bg-ivory border border-champagne text-burgundy">
      {pdf ? <FileText size={28} /> : <img src={url} alt={label} className="w-full h-full object-contain" />}
    </a>
  );
}

function FileField({ field, file, onChange }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const input = useRef(null);
  const { label, key, icon: Icon } = field;
  const types = ['image/jpeg', 'image/png', 'image/webp'];
  if (key === 'proof') types.push('application/pdf');

  async function selectFile(event) {
    const next = event.target.files[0];
    event.target.value = '';
    if (!next) return;
    setError('');
    if (!types.includes(next.type)) return setError('Choose one of the listed file types.');
    if (!next.size || next.size > 5 * 1024 * 1024) return setError('Choose a non-empty file up to 5 MB.');
    setBusy(true);
    try {
      if (next.type === 'application/pdf') {
        if (await next.slice(0, 5).text() !== '%PDF-') throw new Error();
      } else {
        const image = await createImageBitmap(next);
        image.close();
      }
      onChange(next);
    } catch {
      setError('This file could not be read. Try another file.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="border border-champagne p-3 sm:p-4">
      <div className="flex items-center gap-3 sm:gap-4">
        {file ? <FilePreview label={label} file={file} /> :
          <div className="hidden sm:grid place-items-center w-16 h-16 shrink-0 bg-beige text-burgundy">
            <Icon size={25} strokeWidth={1.4} />
          </div>}
        <div className="flex-1 min-w-0">
          <h3 className="text-burgundy font-medium text-sm">{label} *</h3>
          <p className="text-xs text-secondary mt-1">JPG, PNG, WebP{key === 'proof' && ' or PDF'}</p>
          {file && <p className="truncate text-xs mt-1 text-emerald-800">{file.name}</p>}
        </div>
        <input ref={input} type="file" hidden aria-label={label} accept={types.join(',')} onChange={selectFile} />
        <div className="flex flex-col gap-2 items-center">
          <button type="button" disabled={busy} aria-label={(file ? 'Replace ' : 'Upload ') + label}
            className="inline-flex items-center gap-1 text-xs text-burgundy border border-gold px-2 sm:px-3 py-2.5 hover:bg-beige"
            onClick={() => input.current.click()}>
            <Upload size={14} /> {busy ? 'Reading' : file ? 'Replace' : 'Upload'}
          </button>
          {file && <button type="button" aria-label={'Remove ' + label} disabled={busy}
            onClick={() => { onChange(null); setError(''); }}
            className="inline-flex items-center gap-1 text-xs text-burgundy"><Trash2 size={12} />Remove</button>}
        </div>
      </div>
      {error && <p role="alert" className="mt-2 text-xs text-red-800">{error}</p>}
    </div>
  );
}

export function ApplicationDocuments({ files, setFiles }) {
  return <div className="space-y-3">
    <p className="bg-ivory border-l-2 border-gold text-xs leading-5 p-4">
      Attach all three files, up to 5 MB each. They are stored privately for review. They are never added to your public portfolio.
    </p>
    {fields.map(field => <FileField key={field.key} field={field} file={files[field.key]}
      onChange={value => setFiles(prev => ({ ...prev, [field.key]: value }))} />)}
  </div>;
}
