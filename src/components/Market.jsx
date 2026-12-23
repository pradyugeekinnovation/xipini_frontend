import { Operations } from './Operations';
import React,{useState} from 'react'
import {Boxes,Truck,Receipt,Headphones,MapPin,ScrollText,ClipboardCheck,ChartColumn,SlidersHorizontal} from 'lucide-react'
import {useStore} from '../context/StoreContext'
import {useCart} from '../context/CartContext'
import {actions,checks,ledger,serviceable} from '../data/market'
import {formatINR} from '../utils/formatters'

const money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(n/100)
const fields='border border-champagne bg-white p-2 max-w-full'
const button='bg-burgundy text-ivory px-4 py-2 hover:bg-maroon disabled:opacity-70'
const box='border border-champagne bg-white p-5 space-y-4 text-sm'
const links=[
  ['stockroom','My inventory',Boxes],
  ['delivery','Shipping & tracking',Truck],
  ['inspection','Quality control',ClipboardCheck],
  ['reverse','Returns & refunds',Boxes],
  ['finance','Settlements',Receipt],
  ['pickup','Pickup & trust',MapPin],
  ['performance','Performance',ChartColumn],
  ['rates','Pricing rules',SlidersHorizontal],
  ['audit','Shipment audit',ScrollText],
  ['support','Support',Headphones],
]
export function marketLinks(role){
  return links.filter(([key])=>role==='admin'?key!=='stockroom':(role==='customer'?['delivery','reverse','support']:['stockroom','delivery','inspection','reverse','finance','pickup','performance','support']).includes(key)).map(([key,label,icon])=>({key,label,icon}))
}

export function ParcelSummary(){
  const {groups}=useCart()
  const {approvedProducts}=useStore()
  return <div className="space-y-3">
    {groups.map((g,i)=><section key={g.id} className="bg-ivory border-l-2 border-gold p-3 space-y-2 text-xs">
      <p className="uppercase tracking-widest text-burgundy">Parcel {i+1} · {g.pickup}</p>
      <strong className="block">{g.name}</strong>
      {g.lines.map(l=><p key={l.cartItemId}>{l.qty} × {l.name} {!l.customSpec&&!(approvedProducts.find(p=>p.id===l.productId)?.stock>=l.qty)&&<b className="text-red-700">Unavailable</b>}</p>)}
      <p>{g.qc?'Guwahati inspection · 3–5 working days':'Direct dispatch · 48 hours'} + transit</p>
      <p>{money(g.total)} · Delivery included</p>
    </section>)}
  </div>
}

function Shipment({order,g,role,tab}){
  const {moveParcel}=useStore()
  const [note,setNote]=useState('')
  const [index,setIndex]=useState(0)
  const [qty,setQty]=useState(1)
  const [done,setDone]=useState([])
  const [cost,setCost]=useState(65)
  const options=g.actions??actions(g,role)
  const finance=tab==='finance'
  const {payable,contribution}=ledger(g)
  const showReturn=options.includes('Return requested')
  const inspect=options.includes('QC passed')
  return <article className={box}>
    <header className="flex flex-wrap justify-between gap-2">
      <div><p className="text-xs tracking-widest text-gold-dark">{order.id} · {g.pickup}</p>
      <h3 className="font-display text-xl text-burgundy">{g.name}</h3></div>
      <strong className="bg-beige text-burgundy px-3 py-2 self-start">{g.stage}</strong>
    </header>
    <p>{g.qc?'Via Guwahati QC hub':'Direct delivery'} · {g.awb||'Awaiting waybill'}</p>
    {g.lines.map(l=><div key={l.cartItemId} className="flex gap-3 items-center">
      <img src={l.image} alt="" className="w-12 h-16 object-cover"/>
      <div>{l.qty} × {l.name}<p className="text-xs">{formatINR(l.price)} each {finance&&' · '+l.rate+'% commission'}</p></div>
    </div>)}
    <details>
      <summary className="cursor-pointer text-burgundy underline">Order summary &amp; packing slip</summary>
      <div className="p-4 space-y-2 bg-ivory">
        <p>{order.id} &middot; {g.awb||'Pending shipment'}</p>
        <p>Merchandise {money(g.merchandise)} + delivery {money(g.shipping)} - coupon {money(g.promo)} = {money(g.total)}</p>
        <p>{order.paymentStatus} payment &middot; {g.qc&&role==='designer'?'Guwahati QC hub':order.shippingAddress.city}</p>
        <button className={button} onClick={e=>{
          const el=e.currentTarget.closest('article')
          el.classList.add('print-parcel')
          try{window.print()}finally{el.classList.remove('print-parcel')}
        }}>Print parcel</button>
      </div>
    </details>
    <Operations {...{order,g,role,tab}}/>
    {finance?<div className="grid sm:grid-cols-3 gap-4 bg-ivory p-4">
      {Object.entries({Merchandise:g.merchandise,'Xipini markup':g.markup??0,Commission:g.commission,Refund:g.refund,Payable:payable,...(role==='admin'?{'Shipping recovery':g.shipping,'Platform coupon':g.promo,'Freight incurred':g.freight,'Gateway fee':g.fee,Contribution:contribution}:{})}).map(([k,v])=><div key={k}>{k}<strong className="block">{money(v)}</strong></div>)}
    </div>:<>
      <ol className="border-l border-gold pl-4 space-y-2 text-xs">
        {g.events.map((e,i)=><li key={i}><b>{e.stage}</b> · {new Date(e.at).toLocaleString()} {role==='admin'&&e.role} {e.note}</li>)}
      </ol>
      {g.request&&<p>Return · {g.request.qty} × {g.lines[g.request.index].name}</p>}
      {g.refund>0&&<p>Refund · {money(g.refund)}</p>}
      {showReturn&&<div className="flex flex-wrap gap-2"><select aria-label="Return item" className={fields} value={index} onChange={e=>{setIndex(+e.target.value);setQty(1)}}>{g.lines.map((l,i)=><option key={i} value={i}>{l.name}</option>)}</select>
      <label>Quantity <input type="number" className={fields+' w-20'} min="1" max={g.lines[index].qty} value={qty} onChange={e=>setQty(+e.target.value)}/></label></div>}
      {inspect&&<fieldset><legend>Inspection · visual checks only</legend>{checks.map(c=><label className="block py-1" key={c}><input type="checkbox" checked={done.includes(c)} onChange={e=>setDone(e.target.checked?[...done,c]:done.filter(x=>x!==c))}/> {c}</label>)}</fieldset>}
      {!g.actions&&options.some(x=>['Picked up','Inbound to hub','Reverse pickup','RTO initiated'].includes(x))&&<label className="block">Demo freight per leg (₹) <input className={fields+' w-24'} type="number" min="0" value={cost} onChange={e=>setCost(Math.max(0,+e.target.value))}/></label>}
      {options.some(x=>x!=='Settled')&&<input className={fields+' w-full'} aria-label="Shared timeline note" placeholder={showReturn?'Return reason':'Shared timeline note'} value={note} onChange={e=>setNote(e.target.value)}/>}
    </>}
    <div className="flex flex-wrap gap-2">
      {options.filter(x=>finance===(x==='Settled')).map(x=><button key={x} className={button} disabled={(x==='QC passed'&&done.length!==checks.length)||(['Rework','QC rejected','Return declined','Return requested'].includes(x)&&!note.trim())}
        onClick={()=>{moveParcel(order.id,g,x,role,{index,qty,note,checks:done,cost:Math.round(cost*100)});setNote('');setDone([])}}>
        {x==='Settled'?'Mark paid':x==='Return requested'?'Request return':x==='Refunded'?'Inspect, restock & refund':x==='Cancelled'?'Cancel parcel':x}
      </button>)}
    </div>
  </article>
}

function Support({role}){
  const {tickets,sendTicket}=useStore();
  async function submit(e,id){
    e.preventDefault();
    const form=e.currentTarget;
    if(await sendTicket(id,Object.fromEntries(new FormData(form))))form.reset();
  }
  return <div className="space-y-4">
    {role!=='admin'&&<form className={box} onSubmit={e=>submit(e)}>
      <label className="block">Subject<input className={fields+' block w-full'} name="subject" minLength={2} maxLength={120} required/></label>
      <label className="block">How can we help?<textarea name="message" maxLength={4000} required className={fields+' block w-full'}/></label>
      <button className={button}>Open ticket</button>
    </form>}
    {tickets.map(t=><article key={t.id} className={box+' break-words'}>
      <header className="flex justify-between"><h3 className="font-semibold">{t.subject}</h3><span>{t.status}</span></header>
      <p className="text-xs">{t.id} - {t.name} {t.email}</p>
      <p className="whitespace-pre-wrap">{t.message}</p>
      {t.replies.map(m=><div key={m.id} className="border-l-2 border-gold pl-3"><strong>{m.from}</strong>
        <p className="whitespace-pre-wrap">{m.body}</p></div>)}
      <form className="flex flex-wrap gap-2" onSubmit={e=>submit(e,t.id)}>
        {t.guest?<a className="underline" href={'mailto:'+t.email}>Reply by email</a>:<>
        <input className={fields+' flex-1'} aria-label="Reply" name="message" required maxLength={4000} placeholder="Write a reply"/>
        <button className={button}>{t.status==='Resolved'?'Reply and reopen':'Reply'}</button></>}
        {role==='admin'&&<button type="button" className={button} onClick={()=>sendTicket(t.id,{status:t.status==='Open'?'Resolved':'Open'})}>{t.status==='Open'?'Resolve':'Reopen'}</button>}
      </form>
    </article>)}
    {!tickets.length&&<p>No tickets yet.</p>}
  </div>
}

export function Market({role,id,tab,directory,catalog}){
  const {orders,designers,settings,setSettings,publishSettings,updateDesignerProfile}=useStore()
  const products = catalog?.products || []
  const link=marketLinks(role).find(x=>x.key===tab)
  if(!link)return null
  const rows=orders.filter(o=>role!=='customer'||o.customerId===id).flatMap(order=>(order.groups||[]).filter(g=>role!=='designer'||g.sellerId===id).map(g=>({order,g})))
  const list=rows.filter(({g})=>tab==='inspection'?g.qc:tab==='reverse'?g.deliveredAt||g.refundStatus||/RTO|NDR/.test(g.stage):true)
  const sellers=directory ?? designers.filter(d=>d.id===id)
  return <section className="space-y-5">
    <header className="bg-burgundy text-ivory p-6 border-b-4 border-gold">
      <p className="text-xs tracking-widest uppercase text-champagne">xipini · Orders and operations</p>
      <h2 className="font-display text-3xl mt-2">{link.label}</h2>
    </header>
    {tab==='stockroom'?<>
      {!products.some(p=>p.designerId===id)&&<p>No designs yet. Upload a design to manage stock.</p>}
      {products.filter(p=>p.designerId===id).map(p=><form key={p.id+":"+p.stockVersion} className={box} onSubmit={e=>{e.preventDefault();catalog.stock(p,Number(e.currentTarget.units.value))}}>
        <strong>{p.name} &middot; {p.approvalStatus}</strong>
        <div className="flex flex-wrap gap-2 items-center"><label>Available units <input name="units" type="number" min="0" required defaultValue={p.stock} className={fields}/></label>
        <button className={button}>Save stock</button></div>
      </form>)}
    </>:tab==='support'?<Support role={role} id={id}/>:tab==='rates'?<div className={box}>
      {Object.entries({allowance:['Included shipping per parcel (₹)',50],threshold:['Bridal / Muga inspection threshold (₹)',50000],windowDays:['Return window (days)',7],defaultCommissionRate:['Default commission (%)',15]}).map(([k,[name,value]])=><label key={k} className="flex flex-wrap gap-3 justify-between items-center">{name}<input type="number" min="0" className={fields} value={settings[k]??value} onChange={e=>setSettings({...settings,[k]:Math.min(k==='defaultCommissionRate'?99:999999,Math.max(0,Math.round(+e.target.value)))})}/></label>)}
      <button className={button} onClick={publishSettings}>Save pricing rules</button>
      <p>New allowances apply when products are priced. Existing orders keep their original terms.</p>
    </div>:tab==='pickup'||tab==='performance'?sellers.map(d=>{
      const records=rows.filter(r=>r.g.sellerId===d.id)
      return <div className={box} key={d.id}><h3 className="font-display text-xl">{d.labelName} · {d.trust}</h3>
        {tab==='performance'?<p>{records.length} parcels · {records.filter(r=>r.g.deliveredAt).length} delivered · {records.filter(r=>r.g.returnStatus).length} return requests · {records.length<10?'Insufficient data for rating':Math.round(100*records.filter(r=>r.g.events.some(e=>e.stage==='Accepted')).length/records.length)+'% accepted'}</p>:<>
        <p>{d.sellerType} · {d.district||d.city} · {d.pickup||d.city} {d.pickupPin||d.pin}</p>
        {!directory && <form className="flex gap-3 flex-wrap" onSubmit={e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.currentTarget));if(serviceable(data.pin))updateDesignerProfile(d.id,data);else alert('Check the pickup PIN')}}>
          <input className={fields} required name="pickup" aria-label="Pickup address" defaultValue={d.pickup||d.city}/>
          <input className={fields} required name="pin" aria-label="Pickup PIN" defaultValue={d.pickupPin||d.pin||''}/>
          {role==='admin'&&<select className={fields} name="trust" aria-label="Trust level" defaultValue={d.trust}><option>New</option><option>Verified</option><option>Trusted</option><option>Premium Partner</option></select>}
          <button className={button}>Save location</button>
        </form>}</>}
      </div>
    }):!list.length?<div className={box}>No matching parcels yet. New checkout activity appears here.</div>:tab==='audit'?list.flatMap(({order,g})=>g.events.map((e,i)=><p className={box} key={order.id+g.id+i}>{order.id} · {g.name} · {e.role} · {e.stage} · {new Date(e.at).toLocaleString()}</p>)):list.map(({order,g})=><Shipment key={order.id+g.id} {...{order,g,role,tab}}/>)}
  </section>
}
