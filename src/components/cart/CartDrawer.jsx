import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { Drawer } from '../common/Drawer';
import { useUI } from '../../context/UIContext';
import { useCart } from '../../context/CartContext';
import { formatINR } from '../../utils/formatters';

export function CartDrawer() {
  const { isCartOpen, closeCart } = useUI();
  const { items, updateQty, removeFromCart, subtotal, shippingCost, discountAmount, total } = useCart();
  const navigate = useNavigate();

  const goTo = (path) => {
    closeCart();
    navigate(path);
  };

  return (
    <Drawer isOpen={isCartOpen} onClose={closeCart} title={`Your Bag (${items.length})`}>
      <div className="flex flex-col h-full">
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <ShoppingBag className="w-12 h-12 text-gold-dark mb-4 stroke-[1.2]" />
            <h4 className="font-display text-xl text-burgundy">Your Heritage Bag is Empty</h4>
            <p className="text-sm text-muted mt-2 max-w-xs">
              Explore heirloom Muga, crisp Pat silk, or weave your own custom Mekhela Sador.
            </p>
            <button
              type="button"
              onClick={() => goTo('/collections/general')}
              className="mt-6 px-6 py-3 bg-burgundy text-ivory text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors"
            >
              Explore Collections
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-champagne/60 px-6 py-2">
              {items.map((item, idx) => (
                <motion.div
                  key={item.cartItemId}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="py-4 flex gap-4"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-20 h-24 object-cover border border-champagne shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-display text-sm text-burgundy truncate">{item.name}</p>
                    <p className="text-[11px] text-muted truncate">{item.designerName}</p>
                    <p className="text-[11px] text-secondary mt-0.5">
                      {item.fabric} {item.customSpec ? '• Bespoke Custom' : ''}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center border border-champagne bg-white">
                        <button
                          type="button"
                          onClick={() => updateQty(item.cartItemId, item.qty - 1)}
                          aria-label="Decrease quantity"
                          className="p-1.5 hover:bg-beige"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-medium">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.cartItemId, item.qty + 1)}
                          aria-label="Increase quantity"
                          className="p-1.5 hover:bg-beige"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="text-sm font-medium text-charcoal">
                        {formatINR(item.price * item.qty)}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.cartItemId)}
                    aria-label="Remove item"
                    className="text-muted hover:text-rose-700 self-start p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </motion.div>
              ))}
            </div>

            <div className="border-t border-champagne bg-beige/60 p-4 sm:p-6 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-secondary">Subtotal</span>
                <span className="font-semibold text-burgundy">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-xs text-muted">
                <span>{shippingCost<0?"Combined delivery saving":"Delivery"}</span>
                <span>{shippingCost === 0 ? 'Included' : formatINR(shippingCost)}</span>
              </div>
              {discountAmount>0&&<div className="flex justify-between text-sm"><span>Coupon discount</span><span>-{formatINR(discountAmount)}</span></div>}
              <div className="flex justify-between text-burgundy font-semibold"><span>Total</span><span>{formatINR(total)}</span></div>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <Link
                  to="/cart"
                  onClick={closeCart}
                  className="text-center py-3 border border-burgundy text-burgundy text-xs uppercase tracking-widest hover:bg-burgundy hover:text-ivory transition-colors"
                >
                  View Bag
                </Link>
                <button
                  type="button"
                  onClick={() => goTo('/checkout')}
                  className="flex items-center justify-center gap-1.5 py-3 bg-burgundy text-ivory text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors"
                >
                  <span>Checkout</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </Drawer>
  );
}
