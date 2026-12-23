import React, { useEffect, useRef, useState } from 'react';
import { Modal } from '../../components/common/Modal';
import { StatusBadge } from '../../components/common/StatusBadge';
import { api } from '../../utils/api';
import toast from 'react-hot-toast';

export function useDesignerManagement(tab) {
  const [designers, setDesigners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [version, setVersion] = useState(0);
  const savingRef = useRef(false);
  const reload = () => setVersion(n => n + 1);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const rows = [];
        let cursor = '';
        do {
          const { data } = await api('/admin/applications?limit=100' + cursor, { signal });
          rows.push(...data.items);
          cursor = data.next ? '&before=' + data.next : '';
        } while (cursor);
        if (!signal.aborted) setDesigners(rows);
      } catch (err) {
        if (!signal.aborted) setError(err.message);
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [tab, version]);

  async function update(designer, changes) {
    if (savingRef.current) return false;
    savingRef.current = true;
    setSaving(true);
    try {
      const { data } = await api('/admin/applications/' + designer.id, {
        method: 'PATCH', body: { revision: designer.revision, ...changes },
      });
      setDesigners(list => list.map(d => d.id === data.id ? data : d));
      window.dispatchEvent(new Event('designers-changed'));
      toast.success('Designer updated');
      return true;
    } catch (err) {
      toast.error(err.message);
      if (err.status === 409) reload();
      return false;
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }
  return { designers, loading, error, saving, reload, update };
}

const labels = { photo: 'Designer photo', proof: 'ID proof', signature: 'Signature', portfolio: 'Portfolio' };

function Preview({ designer, doc }) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    let objectUrl;
    api('/admin/applications/' + designer.id + '/documents/' + doc.id,
      { signal: controller.signal, file: true }).then(blob => {
      if (!controller.signal.aborted) {
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      }
    }).catch(err => { if (!controller.signal.aborted) setError(err.message); });
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [designer.id, doc.id]);
  const label = labels[doc.type] || doc.type;
  return <div className="border border-champagne bg-white p-3 text-xs space-y-2">
    <strong>{label}</strong>
    {error ? <p role="alert" className="text-rose-700">{error}</p> : !url ? <p>Loading...</p> :
      <a href={url} target="_blank" rel="noopener noreferrer" className="block text-burgundy underline">
        {doc.mime === 'application/pdf' ? 'Open ID proof (PDF)' :
          <><img src={url} alt={label} className="w-full h-32 object-contain mb-2" />View full size</>}
      </a>}
  </div>;
}

export function DesignerReview({ designer, close, update, saving }) {
  const [rate, setRate] = useState(String(designer.commissionRate));
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const pending = designer.status === 'Pending';
  const approved = designer.status === 'Approved';
  async function decide(action) {
    setError('');
    const changes = { action };
    if (['reject','suspend'].includes(action) && !note.trim()) return setError('Enter a reason for the designer.');
    if (action !== 'commission') changes.note = note.trim();
    if (['approve','commission'].includes(action)) {
      if (!/^\d{1,2}(\.\d{1,2})?$/.test(rate) || Number(rate) < 5 || Number(rate) > 40)
        return setError('Enter a commission from 5 to 40 percent, with up to two decimal places.');
      changes.commissionRate = Number(rate);
    }
    if (await update(designer, changes)) close();
  }
  const actions = {
    Pending: [['approve','Approve designer'],['reject','Reject application']],
    Approved: [['commission','Save commission'],['suspend','Suspend designer']],
    Suspended: [['reactivate','Reactivate designer']],
    Rejected: [],
  };
  return <Modal isOpen onClose={() => { if (!saving) close(); }} title={designer.labelName}
    subtitle={designer.name + ' / ' + designer.city} maxWidth="max-w-3xl">
    <div className="space-y-5 text-sm break-words">
      <div className="flex flex-wrap gap-3 items-center">
        <StatusBadge status={designer.status} />
        <span>{designer.sellerType}</span>
        <span>Applied {designer.joinedDate}</span>
      </div>
      <div className="grid sm:grid-cols-2 gap-2 bg-beige/60 p-4">
        <p>{designer.email}</p><p>{designer.phone}</p>
        <p>{[designer.city, designer.district, designer.pin].filter(Boolean).join(', ')}</p>
        <p>{designer.yearsExperience} years of experience</p>
        {designer.instagram && <p>Instagram {designer.instagram}</p>}
        {designer.website && <p>Website {designer.website}</p>}
      </div>
      <div><strong>{designer.specialisation}</strong><p className="whitespace-pre-wrap">{designer.bio}</p></div>
      <h3 className="font-display text-xl text-burgundy">Documents and portfolio</h3>
      <div className="grid sm:grid-cols-3 gap-3">
        {designer.documents.map(doc => <Preview key={doc.id} designer={designer} doc={doc} />)}
        {designer.portfolioImages.map((src,i) => <a key={i} href={src} target="_blank" rel="noopener noreferrer">
          <img src={src} alt="Portfolio sample" className="h-40 w-full object-contain border border-champagne" />
        </a>)}
      </div>
      {!designer.documents.length && <p>No documents on file.</p>}
      {designer.latestNote && <p className="bg-beige p-3 whitespace-pre-wrap">Last review &mdash; {designer.latestNote}</p>}
      {designer.status === 'Rejected' && <p>Waiting for the designer to submit a new application.</p>}
      {(pending || approved) && <label className="block">
        Commission (%)
        <input type="number" min="5" max="40" step="0.01" value={rate} onChange={e=>setRate(e.target.value)}
          className="block w-32 p-2 mt-1 border border-champagne" />
      </label>}
      {designer.status !== 'Rejected' && <label className="block">
        {approved ? 'Suspension reason (required to suspend)' : pending ? 'Review note (required to reject)' : 'Reactivation note (optional)'}
        <textarea maxLength={2000} rows={3} value={note} onChange={e=>setNote(e.target.value)}
          className="block w-full mt-1 border border-champagne p-3" />
      </label>}
      {error && <p role="alert" className="text-rose-700">{error}</p>}
      <div className="flex flex-wrap gap-3">
        {actions[designer.status]?.map(([action,label]) => <button key={action} type="button" disabled={saving}
          onClick={() => decide(action)}
          className="border border-burgundy bg-burgundy text-white px-4 py-3 text-xs uppercase tracking-wider disabled:opacity-50 [&:nth-child(2)]:bg-white [&:nth-child(2)]:text-burgundy">
          {label}
        </button>)}
      </div>
    </div>
  </Modal>;
}
