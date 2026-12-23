export const serviceable = pin => /^[1-9]\d{5}$/.test(pin) && pin !== '999999'
export const allowance = settings => Math.max(0,Math.round(settings.allowance ?? 50))*100
export const rateFor = (p,seller,settings) => Math.max(0,Math.min(99,Number(
  p?.commissionRate ?? seller?.commissionRate ?? settings.categories?.[p?.category] ?? settings.defaultCommissionRate ?? 15
)))
export const grossForNet = (net,rate) => Math.round(net*100/(100-rate))

export function parcels(items,products,designers,settings,discount=0){
  const groups = new Map()
  const fallback = allowance(settings)
  for(const item of items){
    const shipping=item.allowance??fallback
    const seller = designers.find(d=>d.id===item.designerId)
    const product = products.find(p=>p.id===item.productId)
    const pickup = product?.pickup || seller?.pickup || seller?.city || 'Guwahati'
    const id = item.designerId
    if(!groups.has(id)) groups.set(id,{
      id,pickup,sellerId:item.designerId,name:item.designerName,lines:[],shipping,
      saving: -shipping,merchandise:0,commission:0,qc:false,freight:0,refund:0,
      windowDays:settings.windowDays??7,stage:'Placed',events:[],paid:false
    })
    const group=groups.get(id)
    if(shipping>group.shipping){group.saving-=shipping-group.shipping;group.shipping=shipping}
    const rate=item.designerId==='house'?0:rateFor(product,seller,settings)
    const base=(item.price*100-shipping)*item.qty
    const commission=Math.round(base*rate/100)
    group.lines.push({...item,rate,base,commission})
    group.saving+=shipping*item.qty
    group.merchandise+=base
    group.commission+=commission
    group.qc ||= !!item.customSpec || (seller && !['Trusted','Premium Partner'].includes(seller.trust)) ||
      (/muga|bridal|wedding/i.test(product?.fabric+' '+product?.collection) && item.price>=(settings.threshold??50000))
  }
  let remaining=discount*100
  return [...groups.values()].map(g=>{
    const amount=g.merchandise+g.shipping
    const promo=Math.min(amount,remaining)
    remaining-=promo
    return {...g,promo,total:amount-promo,fee:Math.round((amount-promo)*.02)}
  })
}

export const checks=['Fabric and source evidence','Loom disclosure','Colour and photographs','Stains, holes and weaving defects','Border and motifs','Measurements and blouse piece','Care label and protective packing']
export function actions(g, role, now=Date.now()){
  const admin=role==='admin'
  const customer=role==='customer'
  const within=g.deliveredAt && now < g.deliveredAt+g.windowDays*86400000
  if(customer) return g.stage==='Delivered' && within ? ['Return requested'] : ['Placed','Accepted'].includes(g.stage)?['Cancelled']:[]
  const next={
    Placed:['Accepted','Cancelled'],Accepted:['Stock confirmed','Cancelled'],
    'Stock confirmed':['Packed'],Packed:[g.qc?'Inbound to hub':'AWB assigned'],
    'Inbound to hub':['Hub received'],'Hub received':['QC passed','Rework','QC rejected'],
    Rework:['Hub received'],'QC rejected':['Returned to seller'],'QC passed':['Repacked'],
    Repacked:['AWB assigned'],'AWB assigned':['Pickup scheduled'],'Pickup scheduled':['Picked up','Pickup failed'],
    'Pickup failed':['Pickup scheduled'],'Picked up':['In transit'],'In transit':['Out for delivery'],
    'Out for delivery':['Delivered','NDR'],NDR:['Out for delivery','RTO initiated'],
    'RTO initiated':['RTO received'],'RTO received':['Inspected and restocked'],
    'Return requested':['Reverse pickup','Return declined'],'Reverse pickup':['Return received'],
    'Return received':['Refunded'],'Delivered':within||g.paid||g.sellerId==='house'?[]:['Settled'],
    'Return declined':within||g.paid||g.sellerId==='house'?[]:['Settled'],
    Refunded:within||g.paid||g.sellerId==='house'||g.refund===g.total?[]:['Settled']
  }
  if(!admin && !['Placed','Accepted','Stock confirmed','Packed','AWB assigned','Pickup failed'].includes(g.stage))return []
  if(!admin && g.qc && g.stage==='AWB assigned')return []
  return next[g.stage]||[]
}

export function advance(g,stage,role,info={},now=Date.now()){
  if(!actions(g,role,now).includes(stage))return g
  const next={...g,stage,events:[...g.events,{stage,role,at:now,note:info.note}]}
  if(stage==='QC passed'&&!checks.every(c=>info.checks?.includes(c)))return g
  if(stage==='AWB assigned')next.awb='DEMO-'+now
  if(['Inbound to hub','Picked up','Reverse pickup','RTO initiated'].includes(stage))next.freight+=info.cost??6500
  if(stage==='Delivered')next.deliveredAt=now
  if(stage==='Settled')return {...next,stage:g.stage,paid:'DEMO-PAY-'+now}
  if(stage==='Return requested'){
    const line=g.lines[info.index]
    if(!line||!Number.isInteger(info.qty)||info.qty<1||info.qty>line.qty||!info.note?.trim())return g
    next.request={index:info.index,qty:info.qty}
  }
  if(stage==='Refunded'){
    const {index,qty}=g.request
    const line=g.lines[index]
    next.refund=Math.round(g.total*(line.base/line.qty*qty)/g.merchandise)
  }
  if(['Cancelled','Returned to seller','Inspected and restocked'].includes(stage))next.refund=g.total
  return next
}
export function ledger(g){
  const retained=g.total?1-g.refund/g.total:1
  const payable=g.sellerId==='house'?0:Math.round((g.merchandise-(g.markup??0)-g.commission)*retained)
  return {payable,contribution:g.total-g.refund-payable-g.freight-g.fee}
}
export function parentStatus(groups){
  if(groups.every(g=>g.stage===groups[0].stage))return groups[0].stage
  if(groups.some(g=>g.refund))return 'Partially refunded'
  if(groups.some(g=>g.deliveredAt))return 'Partially delivered'
  return groups.some(g=>g.awb)?'Partially shipped':'Processing'
}
