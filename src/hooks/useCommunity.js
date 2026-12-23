import {useState,useEffect,useRef} from 'react';
import toast from 'react-hot-toast';
import {api} from '../utils/api';

export function useCommunity(account,initial){
  const customer=account?.role==='customer',admin=account?.role==='admin';
  const key=account?account.role+account.id:'guest';
  const [state,setState]=useState({});
  const [revision,reload]=useState(0);
  const [published,setPublished]=useState({});
  const [draft,edit]=useState({});
  const [guestViews,setViews]=useState([]);
  const lock=useRef(false);
  const current=useRef(key);
  current.current=key;
  const refresh=()=>reload(v=>v+1);
  useEffect(()=>{
    edit({});
    setViews([]);
    window.addEventListener('focus',refresh);
    return ()=>window.removeEventListener('focus',refresh);
  },[key]);
  useEffect(()=>{
    const controller=new AbortController();
    const {signal}=controller;
    async function read(path,select){
      try{
        const {data}=await api(path,{signal});
        if(!signal.aborted)setState(prev=>({...(prev.key===key?prev:{}),key,...select(data)}));
      }catch(err){if(!signal.aborted)toast.error(err.message,{id:'load-'+path});}
    }
    read(admin?'/review/manage':'/review',reviews=>({reviews}));
    if(customer)read('/customer/profile',profile=>({profile}));
    if(admin)read('/admin/customers',customers=>({customers}));
    if(account)read('/support',tickets=>({tickets}));
    if(admin||customer)read(admin?'/admin/bookings':'/customer/bookings',data=>data);
    api('/storefront',{signal}).then(({data})=>{if(!signal.aborted)setPublished(data);}).catch(()=>{});
    return ()=>controller.abort();
  },[key,revision]);

  async function save(path,method,body,message){
    if(lock.current)return false;
    lock.current=true;
    try{
      const result=await api(path,{method,body});
      if(current.current!==key)return false;
      if(message)toast.success(message);
      if(path.startsWith('/storefront/')){
        const kind=path.split('/').pop();
        setPublished(prev=>({...prev,[kind]:body}));
        edit(prev=>({...prev,[kind]:undefined}));
      }
      if(path==='/customer/profile'||path==='/designer/profile')window.dispatchEvent(new Event('session-changed'));
      if(path==='/designer/profile'||path==='/customer/activity')window.dispatchEvent(new Event('designers-changed'));
      if(path.startsWith('/review')||path.startsWith('/storefront'))window.dispatchEvent(new Event('catalog-changed'));
      window.dispatchEvent(new Event('activity-changed'));
      refresh();
      return result.data;
    }catch(err){toast.error(err.message);return false;}
    finally{lock.current=false;}
  }
  const data=state.key===key?state:{};
  const profile=data.profile;
  const followedDesigners=profile?.followed||[];
  const asCustomer=fn=>customer?fn():(toast.error('Please sign in as a customer first.'),false);
  const cms={...initial.cms,...published.cms,...(admin&&draft.cms)};
  const settings={...initial.settings,...published.settings,...(admin&&draft.settings)};
  const bookings='/customer/bookings/';
  return {customers:customer?(profile?[profile]:[]):data.customers||[],reviews:data.reviews||[],tickets:data.tickets||[],
    weddingConsultations:data.weddingConsultations||[],privateAppointments:data.privateAppointments||[],
    followedDesigners,recentlyViewedIds:[...new Set([...guestViews,...(profile?.recent||[])])].slice(0,6),
    markProductViewed:id=>{
      setViews(rows=>[id,...rows.filter(v=>v!==id)].slice(0,6));
      if(customer&&id.length===36)api('/customer/activity',{method:'POST',body:{id,action:'view'}}).catch(()=>{});
    },
    toggleFollowDesigner:id=>asCustomer(()=>id.length===36?save('/customer/activity','POST',{id,action:followedDesigners.includes(id)?'unfollow':'follow'}):toast('Sample designer')),
    updateDesignerProfile:(_,body)=>save('/designer/profile','PATCH',body,'Studio updated'),
    updateCustomerProfile:(_,body)=>save('/customer/profile','PATCH',body,'Profile updated'),
    addAddress:(_,body)=>save('/customer/addresses'+(body.id?'/'+body.id:''),body.id?'PUT':'POST',body,'Address saved'),
    deleteAddress:(_,id)=>save('/customer/addresses/'+id,'DELETE',{},'Address removed'),
    setDefaultAddress:(_,id)=>save('/customer/addresses/'+id+'/default','PATCH',{},'Default updated'),
    addReview:body=>asCustomer(()=>save('/review','POST',body,'Review submitted for moderation')),
    moderateReview:(id,status)=>save('/review/'+id,'PATCH',{status},'Review updated'),
    sendTicket:(id,body)=>save('/support'+(id?'/'+id:''),id?'PATCH':'POST',body,'Ticket updated'),
    submitWeddingConsultation:body=>asCustomer(()=>save(bookings+'wedding','POST',body)),
    bookPrivateAppointment:body=>asCustomer(()=>save(bookings+'private','POST',body)),
    updateWeddingConsultation:(id,body)=>save('/admin/bookings/wedding/'+id,'PATCH',body,'Request updated'),
    updateAppointment:(id,status)=>save('/admin/bookings/private/'+id,'PATCH',{status},'Request updated'),
    cms,settings,setCms:cms=>edit(prev=>({...prev,cms})),setSettings:settings=>edit(prev=>({...prev,settings})),
    publishCms:()=>save('/storefront/cms','PATCH',cms,'Homepage published'),
    publishSettings:()=>save('/storefront/settings','PATCH',settings,'Settings saved'),
  };
}
