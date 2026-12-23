import React, { useState } from 'react';
import { ShoppingBag, Check } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useUI } from '../../context/UIContext';

export function AddToCartButton({ product, qty = 1, className = '', openDrawer = true, label = 'Add to Bag' }) {
  const { addToCart } = useCart();
  const { openCart } = useUI();
  const [added, setAdded] = useState(false);

  const handleClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if(!await addToCart(product,qty))return;
    setAdded(true);
    if (openDrawer) openCart();
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={product.stock === 0}
      className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 text-[11px] uppercase tracking-[0.18em] font-medium transition-colors ${
        product.stock === 0
          ? 'bg-stone-200 text-stone-700 cursor-not-allowed'
          : added
          ? 'bg-emerald-800 text-ivory'
          : 'bg-burgundy text-ivory hover:bg-gold hover:text-charcoal'
      } ${className}`}
    >
      {added ? <Check className="w-3.5 h-3.5" /> : <ShoppingBag className="w-3.5 h-3.5" />}
      <span>{product.stock === 0 ? 'Sold Out' : added ? 'Added' : label}</span>
    </button>
  );
}
