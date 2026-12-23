import {test} from 'node:test'
import assert from 'node:assert/strict'
import {parcels,actions,advance,checks,ledger,rateFor,grossForNet,serviceable} from '../src/data/market.js'
const item={price:3050,qty:1,designerId:'a',productId:'one'}
const seller={id:'a',trust:'Trusted'}
const [parcel]=parcels([item],[],[seller],{})
test('pricing example in paise',()=>{
  assert.equal(parcel.commission,45000)
  assert.deepEqual(ledger({...parcel,freight:6500}),{payable:255000,contribution:37400})
  assert.equal(grossForNet(255000,15),300000)
})
test('commission overrides, snapshots and PINs',()=>{
  const settings={categories:{Silk:12}}
  const p={category:'Silk'}
  assert.equal(rateFor(p,{},settings),12)
  assert.equal(rateFor(p,{commissionRate:10},settings),10)
  assert.equal(rateFor({...p,commissionRate:0},{commissionRate:10},settings),0)
  settings.allowance=90
  assert.equal(parcel.shipping,5000)
  assert.ok(serviceable('781001'))
  assert.ok(!serviceable('999999'))
})
test('split and combine',()=>{
  const groups=parcels([{...item,qty:2},{...item,designerId:'b'}],[],[seller,{id:'b'}],{})
  assert.equal(groups.length,2)
  assert.equal(groups[0].saving,5000)
  assert.equal(groups[0].total,605000)
  assert.equal(groups[0].qc,false)
  assert.equal(groups[1].qc,true)
})
test('inspection required before outbound',()=>{
  const hub={...parcel,qc:true,stage:'Hub received'}
  assert.equal(advance(hub,'QC passed','admin'),hub)
  assert.equal(advance(hub,'AWB assigned','admin'),hub)
  assert.deepEqual(actions(advance(hub,'Rework','admin'),'admin'),['Hub received'])
  assert.equal(advance(hub,'QC passed','admin',{checks}).stage,'QC passed')
})
test('partial refund and payout once',()=>{
  const [g]=parcels([{...item,qty:2}],[],[seller],{})
  let state=advance({...g,stage:'Delivered',deliveredAt:100},'Return requested','customer',{index:0,qty:1,note:'defect'},101)
  for(const step of ['Reverse pickup','Return received','Refunded'])state=advance(state,step,'admin')
  assert.equal(state.refund,g.total/2)
  assert.equal(advance(state,'Refunded','admin'),state)
  assert.ok(!actions(state,'admin',105).includes('Settled'))
  state=advance(state,'Settled','admin')
  assert.ok(state.paid)
  assert.equal(advance(state,'Settled','admin'),state)
})
