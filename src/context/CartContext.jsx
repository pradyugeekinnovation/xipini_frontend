import React,{createContext,useContext,useState} from 'react';
import { useShopping } from '../hooks/useShopping';
import { useStore } from './StoreContext';
import { apiBase } from '../utils/api';
import { calcDiscountedPrice } from '../utils/formatters';
import { parcels } from '../data/market';
import toast from 'react-hot-toast';

const CartContext=createContext(null);
export function CartProvider({children}){
  const {realCatalog,savedCustomDesigns,products,designers,settings}=useStore();
  const {data,signed,save,run,loading}=useShopping('/cart',savedCustomDesigns.some(d=>d.status==='Approved')||realCatalog,{lines:[]});
  const [bagPulseKey,pulse]=useState(0);
  const lines=data.lines.map(l=>{
    const product=!signed && products.find(p=>p.id===l.productId);
    return {...l,
      ...(product && {price:calcDiscountedPrice(product.price,product.discount),originalPrice:product.price}),
      image:l.image?.startsWith('/product/')?apiBase+l.image:l.image||'/images/weaver-loom.jpg'};
  });
  const items=lines.filter(l=>!l.saved);
  const savedForLater=lines.filter(l=>l.saved);
  async function change(id,action,qty=1,p){
    if(loading){toast('Loading your bag');return false;}
    if(signed)return run({id,action,qty});
    const old=lines.find(l=>l.cartItemId===id);
    const next=lines.filter(l=>l.cartItemId!==id);
    if(action!=='remove'){
      const item=old||{cartItemId:id,productId:id,name:p.name,designerName:p.designerName,
        designerId:p.designerId,price:calcDiscountedPrice(p.price,p.discount),originalPrice:p.price,
        stock:p.stock,image:p.images[0],fabric:p.fabric,colour:p.colour,slug:p.slug};
      const count=action==='add'?(old?.qty||0)+qty:action==='set'?qty:item.qty;
      if(count>item.stock||count>99){toast.error('Insufficient stock');return false;}
      next.push({...item,qty:count,saved:action==='save'});
    }
    save({lines:next});
    return true;
  }
  async function addToCart(product,qty=1,spec){
    if(signed&&!realCatalog&&!spec){toast.error('Sample products are for browsing only.');return false;}
    if(spec&&!signed){toast.error('Sign in to order an approved design.');return false;}
    if(!await change(spec?.designId||product.id,'add',qty,product))return false;
    pulse(k=>k+1);
    toast.success('Added '+product.name+' to your bag');
    return true;
  }
  const discountAmount=(data.promo?.amount||0)/100;
  const groups=parcels(items,products,designers,settings);
  let remaining=data.promo?.amount||0,gross=groups.reduce((sum,g)=>sum+g.total,0);
  for(const g of groups){
    const amount=g.total;
    g.promo=gross&&remaining?Number(BigInt(remaining)*BigInt(Math.round(amount))/BigInt(Math.round(gross))):0;
    remaining-=g.promo;
    gross-=amount;
    g.total-=g.promo;
  }
  const subtotal=items.reduce((sum,i)=>sum+i.price*i.qty,0);
  const shippingCost=-groups.reduce((n,g)=>n+g.saving,0)/100;
  const totalCount=items.reduce((sum,i)=>sum+i.qty,0);
  return <CartContext.Provider value={{items,groups,savedForLater,addToCart,loading,quote:data.quote,
    removeFromCart:id=>change(id,'remove'),updateQty:(id,n)=>n>0?change(id,'set',n):change(id,'remove'),
    saveForLater:id=>change(id,'save'),moveToCartFromSaved:id=>change(id,'restore'),
    refreshCart:()=>run(),subtotal,promo:data.promo,applyCoupon:signed?code=>run({action:"coupon",code}):null,discountAmount,shippingCost,total:subtotal+shippingCost-discountAmount,totalCount,bagPulseKey,
  }}>{children}</CartContext.Provider>;
}
export const useCart=()=>useContext(CartContext);
