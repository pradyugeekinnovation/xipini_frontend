import React,{useState} from 'react';
import toast from 'react-hot-toast';
import {useStore} from '../context/StoreContext';
import {api} from '../utils/api';
import {formatINR} from '../utils/formatters';

const button='bg-burgundy text-ivory px-4 py-2 text-sm disabled:opacity-50';
const field='border border-champagne p-2 w-full bg-white';
let checkout;
function loadCheckout(){
  if(window.Razorpay)return Promise.resolve();
  if(!checkout)checkout=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='https://checkout.razorpay.com/v1/checkout.js';
    script.onload=resolve;
    script.onerror=()=>{checkout=null;reject(new Error('Unable to load Razorpay.'));};
    document.head.appendChild(script);
  });
  return checkout;
}
export function PayButton({order}){
  const {reloadOrders}=useStore();
  const [busy,setBusy]=useState(false);
  if(!order?.canPay)return null;
  async function pay(){
    setBusy(true);
    const done=()=>{setBusy(false);reloadOrders();};
    try{
      await loadCheckout();
      const {data}=await api('/payment',{method:'POST',body:{order:order.id}});
      new window.Razorpay({...data,name:'Xipini',description:order.id,modal:{ondismiss:done},
        handler:async proof=>{
          try{
            await api('/payment/verify',{method:'POST',body:proof});
            toast.success('Payment confirmed');
          }catch(err){toast.error(err.message);}
          finally{done();}
        }}).open();
    }catch(err){toast.error(err.message);done();}
  }
  return <button className={button} disabled={busy} onClick={pay}>Pay {formatINR(order.total)} with Razorpay</button>;
}

export function Operations({order,g,tab,role}){
  const {operate}=useStore();
  const [busy,setBusy]=useState(false);
  const admin=role==='admin',customer=role==='customer';
  const paid=['Paid','Partially refunded'].includes(order.paymentStatus);
  const within=g.deliveredAt&&Date.now()<g.deliveredAt+g.windowDays*86400000;
  const finance=tab==='finance';
  async function send(module,action,fields={}){
    setBusy(true);
    const result=await operate('/'+module+'/'+g.id,'POST',{action,...fields});
    setBusy(false);
    if(result)toast.success(result.status||String(result));
  }
  function action(module,key,label){
    return <button type="button" className={button} disabled={busy} onClick={()=>send(module,key)}>{label}</button>;
  }
  function form(module,key,label,inputs){
    return <form className="grid gap-3 sm:grid-cols-2" onSubmit={e=>{
      e.preventDefault();
      const values=Object.fromEntries(new FormData(e.currentTarget));
      for(const k of Object.keys(values))if(!['pickup','reference','reason'].includes(k))values[k]=Number(values[k]);
      send(module,key,values);
    }}>
      {Object.entries(inputs).map(([name,title])=><label key={name}>{title}
        <input required className={field} name={name} type={['pickup','reference','reason'].includes(name)?'text':'number'} min="1"/>
      </label>)}
      <button className={button+' self-end'} disabled={busy}>{label}</button>
    </form>;
  }
  if(finance){
    if(g.sellerId==='house')return <p>House parcel</p>;
    if(g.refundStatus||g.stage==='Cancelled'||(g.returnStatus&&g.returnStatus!=='Declined'))return <p>Settlement on hold or excluded</p>;
    if(!paid||!g.deliveredAt||within)return <p>Settlement becomes available after payment, delivery and the return window.</p>;
    return <div className="space-y-3">
      <p>{g.settlement||'Eligible'} ? {formatINR((g.merchandise-(g.markup??0)-g.commission)/100)}</p>
      {!g.settlement&&action('payout','request','Request settlement')}
      {admin&&g.settlement==='Requested'&&action('payout','approve','Approve settlement')}
      {admin&&g.settlement==='Approved'&&form('payout','paid','Record completed transfer',{reference:'Bank transfer reference'})}
    </div>;
  }
  return <div className="space-y-3">
    <p>Payment {order.paymentStatus} {g.shipment&&' ? Shiprocket '+g.shipment}</p>
    {admin&&tab==='delivery'&&paid&&<>
      {!g.shipment&&g.stage===(g.qc?'QC passed':'Packed')&&form('shipping','book','Create Shiprocket shipment',{
        pickup:'Registered pickup name',weight:'Weight (g)',length:'Length (cm)',width:'Width (cm)',height:'Height (cm)'})}
      {g.shipment==='Booked'&&form('shipping','assign','Assign AWB',{courier:'Shiprocket courier ID'})}
      {g.shipment==='AWB assigned'&&action('shipping','pickup','Schedule pickup')}
      {g.awb&&action('shipping','track','Check carrier status')}
    </>}
    {g.returnStatus&&<p>Return {g.returnStatus} ? {g.returnReason}</p>}
    {customer&&within&&paid&&!g.returnStatus&&form('returns','request','Request full parcel return',{reason:'Reason for return'})}
    {admin&&g.returnStatus==='Requested'&&<div className="flex gap-3">{action('returns','approve','Approve return')}{action('returns','decline','Decline return')}</div>}
    {admin&&g.returnStatus==='Approved'&&action('returns','receive','Confirm inspected return and restock')}
    {g.refundStatus&&<p>Refund {g.refundStatus} ? {formatINR(g.total/100)}</p>}
    {admin&&g.refundStatus==='Requested'&&action('returns','refund','Issue Razorpay refund')}
    {admin&&['Processing','Failed'].includes(g.refundStatus)&&action('returns','refresh','Check Razorpay refund')}
  </div>;
}
