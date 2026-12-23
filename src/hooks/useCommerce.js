import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { api, apiBase } from '../utils/api';

const image = path=>path?.startsWith('/product/')?apiBase+path:path;
function normalize(order){
  const groups=order.groups.map(g=>({...g,lines:g.lines.map(l=>({...l,image:image(l.image)}))}));
  return {...order,groups,items:groups.flatMap(g=>g.lines)};
}
const request=r=>({...r,sample:r.sample?apiBase+r.sample:''});
export function useCommerce(account){
  const key=account && (account.role!=='designer'||account.status==='Approved')?account.id+account.role:null;
  const [state,setState]=useState({});
  const [revision,refresh]=useState(0);
  const lock=useRef(false);
  const reload=()=>refresh(n=>n+1);
  useEffect(()=>{
    if(!key)return;
    const controller=new AbortController();
    const {signal}=controller;
    Promise.all([api('/order',{signal}),api('/custom-design',{signal}),account.role==='admin'?api('/coupon',{signal}):{data:[]}]).then(([orders,designs,coupons])=>{
      if(!signal.aborted)setState({key,coupons:coupons.data,orders:orders.data.map(normalize),customRequests:designs.data.map(request)});
    }).catch(err=>{if(!signal.aborted)toast.error(err.message);});
    window.addEventListener('focus',reload);
    return ()=>{controller.abort();window.removeEventListener('focus',reload);};
  },[key,revision]);
  async function change(path,method,body){
    if(lock.current)return null;
    lock.current=true;
    try{
      const result=await api(path,{method,body});
      reload();
      window.dispatchEvent(new Event('activity-changed'));
      if(path.startsWith('/order')||path.startsWith('/returns'))window.dispatchEvent(new Event('catalog-changed'));
      return result?.data||true;
    }catch(err){toast.error(err.message);reload();return null;}
    finally{lock.current=false;}
  }
  async function submitCustomRequest({sample,...details}){
    if(account?.role!=='customer'){toast.error('Sign in as a customer to send a design.');return null;}
    const body=new FormData();
    body.set('details',JSON.stringify(details));
    if(sample)body.set('sample',await (await fetch(sample)).blob(),'sample.jpg');
    const created=await change('/custom-design','POST',body);
    if(created)toast.success('Design submitted for review');
    return created;
  }
  const {coupons=[],orders=[],customRequests=[]}=state.key===key?state:{};
  return {orders,customRequests,coupons,reloadOrders:reload,operate:change,
    addCoupon:body=>change('/coupon','POST',body),
    toggleCoupon:id=>change('/coupon/'+id,'PATCH',{active:!coupons.find(c=>c.id===id).active}),savedCustomDesigns:customRequests.filter(r=>r.kind==='studio'),
    submitCustomRequest,updateCustomRequest:(id,patch)=>change('/custom-design/'+id,'PATCH',patch),
    moveParcel:(_,group,stage,role,{note,checks}={})=>change('/order/'+group.id,'PATCH',{stage,previous:group.stage,note,checks}),
    placeOrder:payload=>change('/order','POST',payload)};
}
