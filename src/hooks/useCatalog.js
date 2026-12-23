import { useEffect, useRef, useState } from 'react';
import { api, apiBase } from '../utils/api';
import toast from 'react-hot-toast';

async function readProducts(role, signal) {
  const products = [];
  let cursor = '';
  let hasPublished = false;
  do {
    const path = role ? '/product/manage' : '/product';
    const page = await api(path + '?limit=100' + cursor, { signal });
    if (!cursor) hasPublished = page.hasPublished;
    products.push(...page.data.map(p => ({ ...p, images:p.images.map(url => apiBase + url) })));
    cursor = page.next ? '&before=' + page.next : '';
  } while (cursor);
  return { products, hasPublished };
}

export function useCatalog(role = '', enabled = true) {
  const [state, setState] = useState({ products:[], options:null, loading:true });
  const [busy, setBusy] = useState(false);
  const writing = useRef(false);
  const [revision, setRevision] = useState(0);
  const refresh = () => setRevision(n => n+1);
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const signal = controller.signal;
    Promise.all([
      readProducts(role, signal),
      api(role==='admin' ? '/product/manage/options' : '/product/options',{signal}),
    ]).then(([list, options]) => {
      if (!signal.aborted) setState({ ...list, options:options.data, loading:false });
    }).catch(error => {
      if (!signal.aborted) setState(prev=>({...prev,loading:false,error:error.message}));
    });
    return () => controller.abort();
  },[role, revision, enabled]);

  useEffect(() => {
    window.addEventListener('catalog-changed',refresh);
    window.addEventListener('focus',refresh);
    window.addEventListener('designers-changed',refresh);
    return () => {
      window.removeEventListener('catalog-changed',refresh);
      window.removeEventListener('focus',refresh);
      window.removeEventListener('designers-changed',refresh);
    };
  },[]);

  async function change(path,method,body,message) {
    if (writing.current) return false;
    writing.current = true;
    setBusy(true);
    try {
      await api(path,{method,body});
      window.dispatchEvent(new Event('catalog-changed'));
      toast.success(message);
      return true;
    } catch (error) {
      toast.error(error.message);
      if (error.status === 409) refresh();
      return false;
    } finally {
      writing.current=false;
      setBusy(false);
    }
  }

  function stock(product, value) {
    if (!Number.isSafeInteger(value) || value<0) return toast.error('Enter a non-negative stock count.');
    return change('/inventory/'+product.id,'PATCH',{stock:value,stockVersion:product.stockVersion},'Stock updated');
  }

  function archive(product) {
    if (window.confirm('Remove "' + product.name + '" from the catalog?')) {
      return change('/product/'+product.id,'DELETE',{revision:product.revision},'Product archived');
    }
  }
  return { ...state, change, stock, busy, archive, refresh };
}
