import { useCommerce } from '../hooks/useCommerce';
import { useCatalog } from '../hooks/useCatalog';
import { usePublicDesigners } from '../hooks/usePublicDesigners';
import React, { createContext, useContext, useMemo, useState } from 'react';
import { dataService } from '../data/dataService';
import { useCommunity } from '../hooks/useCommunity';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const initial = useMemo(() => dataService.getInitialData(), []);
  const catalog = useCatalog();
  const samples = useMemo(() => initial.products.map(product => {
    const category = catalog.options?.categories.find(row=>row.name===product.category);
    const collection = catalog.options?.collections.find(row=>row.name===product.collection);
    const rate = category?.markup_bps ?? collection?.markup_bps ?? 0;
    return rate ? {...product,price:Math.round(product.price*(10000+rate)/10000)} : product;
  }),[initial,catalog.options]);
  const products = catalog.hasPublished === false ? samples : catalog.products;
  const categories = catalog.options?.categories || [];
  const collections = useMemo(() => {
    if (!catalog.options) return initial.collections;
    const live = catalog.options.collections.map(row => {
      const existing = initial.collections.find(c=>c.slug===row.slug);
      return {
        ...existing, ...row, title:row.name, description:row.description || existing?.description,
        route:existing?.route || '/collections/general?collection='+row.slug,
        image:catalog.products.find(p=>p.collectionSlug===row.slug)?.images[0] || existing?.image || '/images/weaver-loom.jpg',
      };
    });
    return [...live, ...initial.collections.filter(c=>c.slug==='designers')];
  },[catalog.options,catalog.products,initial]);
  const [account,setAccount]=useState(null);
  const commerce=useCommerce(account);
  const community=useCommunity(account,initial);
  const publicStudios = usePublicDesigners();
  const approvedDesigners=useMemo(()=>catalog.hasPublished===false
    ?[...publicStudios,...initial.designers.filter(d=>d.status==='Approved'&&d.id!=='house')]:publicStudios,
    [catalog.hasPublished,publicStudios,initial]);
  const designers=useMemo(()=>{
    if(account?.role!=='designer')return approvedDesigners;
    const own={signatureMotifs:[],portfolioImages:[],socialLinks:{},...publicStudios.find(d=>d.id===account.designerId),...account,id:account.designerId};
    return [own,...approvedDesigners.filter(d=>d.id!==own.id)];
  },[account,approvedDesigners,publicStudios]);
  const approvedProducts = useMemo(() => {
    if (catalog.hasPublished !== false) return catalog.products;
    const approved = new Set(approvedDesigners.map(d=>d.id));
    return samples.filter(p=>p.approvalStatus==='Approved' && (p.designerId==='house'||approved.has(p.designerId)));
  }, [catalog.hasPublished,catalog.products,samples,approvedDesigners]);

  const analyticsMonthlyRevenue=useMemo(()=>{
    const byMonth=new Map();
    for(const order of commerce.orders){
      if(order.status==='Cancelled')continue;
      const month=order.createdAt.slice(0,7);
      const row=byMonth.get(month)||{month,revenue:0,orders:0};
      row.orders++;
      row.revenue+=order.groups.reduce((sum,g)=>sum+(g.stage==='Cancelled'?0:g.total-g.refund),0)/100;
      byMonth.set(month,row);
    }
    return [...byMonth.values()].reverse();
  },[commerce.orders]);

  return (
    <StoreContext.Provider
      value={{
        designers,
        approvedDesigners,
        products,
        approvedProducts,
        collections,
        catalogLoading: catalog.loading,
        catalogError: catalog.error,
        catalogOptions: catalog.options,
        realCatalog: catalog.hasPublished,
        categories,
        ...commerce, publicStudios,
        ...community,analyticsMonthlyRevenue,syncAccount:setAccount,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
