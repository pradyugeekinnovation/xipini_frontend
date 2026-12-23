import {ParcelSummary} from '../../components/Market'
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, Bookmark, ArrowRight } from 'lucide-react';
import { PageTransition } from '../../components/animations/PageTransition';
import { useCart } from '../../context/CartContext';
import { formatINR } from '../../utils/formatters';

export function CartPage() {
  const {
    items,
    savedForLater,promo,applyCoupon,
    updateQty,
    removeFromCart,
    saveForLater,
    moveToCartFromSaved,
    subtotal,
    discountAmount,
    shippingCost,
    total,
  } = useCart();

  const navigate=useNavigate();
  return (
    <PageTransition pageTitle="Shopping Bag">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 store-section">
        <h1 className="font-display text-3xl md:text-4xl text-burgundy mb-8">
          Your Shopping Bag ({items.length})
        </h1>

        {items.length === 0 ? (
          <div className="bg-white border border-champagne p-14 text-center space-y-4">
            <h2 className="font-display text-2xl text-burgundy">Your bag is currently empty</h2>
            <p className="text-sm text-secondary">
              Explore our curated Assamese Mekhela Sador collections or create a bespoke weave.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <Link
                to="/collections/general"
                className="px-6 py-3 bg-burgundy text-ivory text-xs uppercase tracking-widest"
              >
                Explore General Collection
              </Link>
              <Link
                to="/custom-design"
                className="px-6 py-3 border border-burgundy text-burgundy text-xs uppercase tracking-widest"
              >
                Customise Your Sador
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-4">
              {items.map((item) => (
                <div
                  key={item.cartItemId}
                  className="bg-white border border-champagne p-4 sm:p-5 flex flex-col sm:flex-row gap-5"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-24 h-32 object-cover border border-champagne shrink-0"
                  />
                  <div className="flex-1 space-y-1.5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display text-lg text-burgundy">{item.name}</h3>
                        <p className="text-xs text-muted">by {item.designerName}</p>
                      </div>
                      <p className="font-semibold text-burgundy">{formatINR(item.price * item.qty)}</p>
                    </div>
                    <p className="text-xs text-secondary">
                      Fabric: {item.fabric} • Colour: {item.colour}
                    </p>
                    {item.customSpec && (
                      <p className="text-[11px] bg-beige px-2.5 py-1 inline-block text-burgundy">
                        Bespoke: {item.customSpec.sadorBorder} • {item.customSpec.motifs?.join(', ')}
                      </p>
                    )}

                    <div className="pt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex items-center border border-champagne">
                        <button
                          type="button"
                          onClick={() => updateQty(item.cartItemId, item.qty - 1)}
                          className="p-2 hover:bg-beige"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-sm">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.cartItemId, item.qty + 1)}
                          className="p-2 hover:bg-beige"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-4 text-xs">
                        <button
                          type="button"
                          onClick={() => saveForLater(item.cartItemId)}
                          className="inline-flex items-center gap-1 text-secondary hover:text-burgundy"
                        >
                          <Bookmark className="w-3.5 h-3.5" /> Save for Later
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartItemId)}
                          className="inline-flex items-center gap-1 text-rose-700 hover:underline"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-4 bg-white border border-champagne p-6 h-fit space-y-5">
              <h2 className="font-display text-xl text-burgundy border-b border-champagne pb-3">
                Order Summary
              </h2>

              <ParcelSummary/>
              {applyCoupon&&<form className="flex gap-2 my-4" onSubmit={async e=>{
                e.preventDefault();
                const form=e.currentTarget;
                if(await applyCoupon(promo?'':form.code.value))form.reset();
              }}>
                {promo?<span className="flex-1">{promo.code} applied</span>:<input className="min-w-0 flex-1 border p-2 uppercase" name="code" required placeholder="Coupon code" aria-label="Coupon code"/>}
                <button className="px-4 bg-burgundy text-ivory py-2">{promo?'Remove':'Apply'}</button>
              </form>}

              <div className="space-y-2.5 text-sm border-t border-champagne pt-4">
                <div className="flex justify-between">
                  <span className="text-secondary">Subtotal</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-800">
                    <span>Coupon Discount</span>
                    <span>-{formatINR(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-secondary">{shippingCost<0?"Combined delivery saving":"Delivery"}</span>
                  <span>{shippingCost === 0 ? 'Included' : formatINR(shippingCost)}</span>
                </div>
                <div className="flex justify-between text-base font-semibold text-burgundy pt-3 border-t border-champagne">
                  <span>Estimated Total</span>
                  <span>{formatINR(total)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="w-full py-3.5 bg-burgundy text-ivory text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-gold hover:text-charcoal transition-colors"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Saved for Later */}
        {savedForLater.length > 0 && (
          <div className="mt-14 pt-10 border-t border-champagne">
            <h2 className="font-display text-2xl text-burgundy mb-5">Saved for Later</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {savedForLater.map((item) => (
                <div key={item.cartItemId} className="bg-white border border-champagne p-4 space-y-3">
                  <img src={item.image} alt={item.name} className="w-full h-44 object-cover" />
                  <p className="font-display text-base text-burgundy truncate">{item.name}</p>
                  <p className="text-sm font-medium">{formatINR(item.price)}</p>
                  <button
                    type="button"
                    onClick={() => moveToCartFromSaved(item.cartItemId)}
                    className="w-full py-2 bg-burgundy text-ivory text-xs uppercase tracking-widest"
                  >
                    Move to Bag
                  </button>
                  <button className="text-sm underline" onClick={()=>removeFromCart(item.cartItemId)}>Remove</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
