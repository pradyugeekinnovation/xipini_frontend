import {serviceable} from '../../data/market'
import {ParcelSummary} from '../../components/Market'
import toast from 'react-hot-toast'
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { PageTransition } from '../../components/animations/PageTransition';
import { FormInput } from '../../components/common/FormInput';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../utils/formatters';

const CHECKOUT_STEPS = ['Customer Info', 'Delivery Address', 'Order Summary', 'Confirm'];

export function CheckoutPage() {
  const {items,quote,loading,refreshCart,subtotal,discountAmount,shippingCost,total}=useCart();
  const {user}=useAuth();
  const {placeOrder,customers}=useStore();
  const saved=customers.find(c=>c.id===user?.id)?.addresses||[];
  function chooseAddress(a){
    if(!a)return;
    setAddress({line1:a.line1,city:a.city,state:a.state,pincode:a.pincode});
    setCustomerInfo(prev=>({...prev,name:a.name,phone:a.phone}));
  }
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [customerInfo,setCustomerInfo]=useState({name:'',email:'',phone:''});
  React.useEffect(()=>{if(user)setCustomerInfo({name:user.name,email:user.email,phone:user.phone||''});},[user?.id]);
  const [address,setAddress]=useState({line1:'',city:'',state:'',pincode:''});
  const [sending,setSending]=useState(false);
  const [reviewed,setReviewed]=useState(null);
  if(loading)return <p className="p-12 text-center">Loading your bag...</p>;
  if(!quote||items.some(i=>i.unavailable))return <section className="p-16 text-center space-y-4">
    <h1 className="font-display text-3xl">Before checkout</h1>
    {user?.role!=='customer'?<button className="underline" onClick={()=>navigate('/login')}>Sign in as a customer to continue</button>:
      <p>{items.some(i=>i.unavailable)?'Remove unavailable items or adjust quantities in your bag.':'Sample products are for browsing only.'}</p>}
    <button className="block mx-auto underline" onClick={()=>navigate('/cart')}>Return to bag</button>
  </section>;
  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-4">
        <h2 className="font-display text-3xl text-burgundy">Nothing to Checkout</h2>
        <button
          type="button"
          onClick={() => navigate('/collections/general')}
          className="px-6 py-3 bg-burgundy text-ivory text-xs uppercase tracking-widest"
        >
          Browse Collections
        </button>
      </div>
    );
  }

  async function handleCompleteOrder(){
    if(sending)return;
    if(quote!==reviewed){setStep(2);return toast.error('Your bag changed. Review your order again.');}
    setSending(true);
    const order=await placeOrder({customerInfo:{...customerInfo,phone:customerInfo.phone.replace(/[^0-9]/g,"")},shippingAddress:address,quote,totalPaise:Math.round(total*100)});
    if(order)navigate('/order-confirmation',{replace:true,state:{order}});
    else setStep(0);
    await refreshCart();
    setSending(false);
  }

  return (
    <PageTransition pageTitle="Checkout">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 store-section">
        <h1 className="font-display text-3xl md:text-4xl text-burgundy mb-6">
          Secure Atelier Checkout
        </h1>

        {/* Stepper */}
        <div className="grid grid-cols-4 gap-2 mb-8">
          {CHECKOUT_STEPS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => idx <= step && setStep(idx)}
              className={`py-2.5 px-3 text-xs uppercase tracking-wider border text-center ${
                idx === step
                  ? 'bg-burgundy text-ivory border-burgundy'
                  : idx < step
                  ? 'bg-beige text-burgundy border-gold'
                  : 'bg-white text-muted border-champagne'
              }`}
            >
              {idx < step && <Check className="w-3.5 h-3.5 inline mr-1" />}
              {label}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 bg-white border border-champagne p-6 md:p-8 space-y-6">
            {step === 0 && (
              <div className="space-y-4">
                <h2 className="font-display text-2xl text-burgundy">Patron Information</h2>
                <FormInput
                  label="Full Name"
                  required
                  value={customerInfo.name}
                  onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
                />
                <div className="grid sm:grid-cols-2 gap-4">
                  <FormInput
                    label="Email Address"
                    type="email"
                    required
                    value={customerInfo.email}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
                  />
                  <FormInput
                    label="Mobile Number"
                    required
                    value={customerInfo.phone}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => customerInfo.name.trim().length>1 && /.+@.+[.].+/.test(customerInfo.email) && /^(91)?[6-9][0-9]{9}$/.test(customerInfo.phone.replace(/[^0-9]/g,""))?setStep(1):toast.error("Enter your name, email and mobile number.")}
                  className="px-7 py-3 bg-burgundy text-ivory text-xs uppercase tracking-widest"
                >
                  Continue to Delivery Address
                </button>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <h2 className="font-display text-2xl text-burgundy">Delivery Address</h2>
                {saved.length>0&&<label className="block">Saved addresses<select className="block border p-3 w-full" value="" onChange={e=>chooseAddress(saved.find(a=>a.id===e.target.value))}><option value="">Choose a saved address</option>{saved.map(a=><option key={a.id} value={a.id}>{a.label} - {a.line1} {a.isDefault?"(default)":""}</option>)}</select></label>}
                <FormInput
                  label="Street Address / Landmark"
                  required
                  value={address.line1}
                  onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                />
                <div className="grid sm:grid-cols-3 gap-4">
                  <FormInput
                    label="City"
                    required
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  />
                  <FormInput
                    label="State"
                    required
                    value={address.state}
                    onChange={(e) => setAddress({ ...address, state: e.target.value })}
                  />
                  <FormInput
                    label={serviceable(address.pincode)?"PIN Code":"PIN Code - Unavailable"}
                    required
                    value={address.pincode}
                    onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(0)}
                    className="px-5 py-3 border border-champagne text-xs uppercase tracking-widest"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => [address.city,address.state,address.line1].every(v=>v.trim().length>=2)&&serviceable(address.pincode)?setStep(2):toast.error("Complete your address and six-digit PIN.")}
                    className="px-7 py-3 bg-burgundy text-ivory text-xs uppercase tracking-widest"
                  >
                    Review Summary
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <h2 className="font-display text-2xl text-burgundy">Order Summary</h2>
                <div className="bg-beige/60 border border-champagne p-4 text-xs space-y-1">
                  <p className="font-semibold text-burgundy">Delivering to: {customerInfo.name}</p>
                  <p>
                    {address.line1}, {address.city}, {address.state} – {address.pincode}
                  </p>
                  <p>{customerInfo.phone} • {customerInfo.email}</p>
                </div>

                <div className="divide-y divide-champagne/60">
                  {items.map((item) => (
                    <div key={item.cartItemId} className="py-3 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <img src={item.image} alt={item.name} className="w-14 h-16 object-cover" />
                        <div>
                          <p className="font-display text-sm text-burgundy">{item.name}</p>
                          <p className="text-xs text-muted">
                            Qty: {item.qty} • {item.designerName}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-medium">{formatINR(item.price * item.qty)}</span>
                    </div>
                  ))}
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-5 py-3 border border-champagne text-xs uppercase tracking-widest"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {setReviewed(quote);setStep(3)}}
                    className="px-7 py-3 bg-burgundy text-ivory text-xs uppercase tracking-widest"
                  >
                    Continue to Confirmation
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <h2 className="font-display text-2xl text-burgundy">Confirm your order</h2>
                <p className="bg-ivory border border-champagne p-4 text-sm">Placing your order will not charge you. When online payment is available, continue to Razorpay on the confirmation screen.</p>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-5 py-3 border border-champagne text-xs uppercase tracking-widest"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={sending} onClick={handleCompleteOrder}
                    className="flex-1 py-3.5 bg-burgundy text-ivory text-xs uppercase tracking-[0.2em] hover:bg-gold hover:text-charcoal transition-colors font-semibold"
                  >
                    Place Order • {formatINR(total)}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-4 bg-white border border-champagne p-6 h-fit space-y-3 text-sm">
            <h3 className="font-display text-lg text-burgundy border-b border-champagne pb-2">
              Bag Summary ({items.length})
            </h3>
            <ParcelSummary/><div className="flex justify-between">
              <span className="text-secondary">Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-800">
                <span>Discount</span>
                <span>-{formatINR(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-secondary">{shippingCost<0?"Combined delivery saving":"Delivery"}</span>
              <span>{shippingCost === 0 ? 'Included' : formatINR(shippingCost)}</span>
            </div>
            <div className="flex justify-between font-semibold text-base text-burgundy pt-3 border-t border-champagne">
              <span>Payable</span>
              <span>{formatINR(total)}</span>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
