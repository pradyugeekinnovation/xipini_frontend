import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, Check, Star } from 'lucide-react';
import { Modal } from '../common/Modal';
import { useUI } from '../../context/UIContext';
import { useStore } from '../../context/StoreContext';
import { useCart } from '../../context/CartContext';
import { calcDiscountedPrice, formatINR } from '../../utils/formatters';
import { AddToCartButton } from './AddToCartButton';
import { WishlistButton } from './WishlistButton';

export function ProductQuickView() {
  const { quickViewProduct, closeQuickView } = useUI();
  const { designers } = useStore();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [imgIdx, setImgIdx] = useState(0);

  if (!quickViewProduct) return null;

  const prod = quickViewProduct;
  const designer = designers.find((d) => d.id === prod.designerId);
  const finalPrice = calcDiscountedPrice(prod.price, prod.discount);
  const images = prod.images?.length ? prod.images : ['/images/muga-gold-sador.jpg'];

  return (
    <Modal isOpen={Boolean(quickViewProduct)} onClose={closeQuickView} maxWidth="max-w-4xl">
      <div className="grid md:grid-cols-2 gap-7">
        {/* Images */}
        <div className="space-y-3">
          <div className="aspect-[3/4] overflow-hidden border border-champagne bg-beige">
            <img
              src={images[imgIdx] || images[0]}
              alt={prod.name}
              className="w-full h-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2">
              {images.map((src, i) => (
                <button
                  key={src + i}
                  type="button"
                  onClick={() => setImgIdx(i)}
                  className={`w-16 h-20 border overflow-hidden ${
                    i === imgIdx ? 'border-burgundy ring-1 ring-gold' : 'border-champagne opacity-75'
                  }`}
                >
                  <img src={src} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs uppercase tracking-widest text-gold-dark">
              <span>{prod.collection}</span>
              <span>{prod.sku}</span>
            </div>
            <h2 className="font-display text-2xl md:text-3xl text-burgundy leading-snug">
              {prod.name}
            </h2>
            {designer && (
              <Link
                to={`/designers/${designer.slug}`}
                onClick={closeQuickView}
                className="inline-block text-sm text-secondary hover:text-burgundy underline decoration-gold/60"
              >
                Woven by {designer.labelName} ({designer.city})
              </Link>
            )}

            <div className="flex items-center gap-3 pt-1">
              <span className="font-display text-2xl text-burgundy font-semibold">
                {formatINR(finalPrice)}
              </span>
              {prod.discount > 0 && (
                <span className="text-sm line-through text-muted">{formatINR(prod.price)}</span>
              )}
              {prod.rating > 0 && (
                <span className="ml-auto inline-flex items-center gap-1 text-xs text-secondary">
                  <Star className="w-3.5 h-3.5 fill-gold text-gold" /> {prod.rating}
                </span>
              )}
            </div>

            <p className="text-sm text-charcoal leading-relaxed">{prod.description}</p>

            <div className="grid grid-cols-2 gap-2.5 bg-beige/60 border border-champagne/70 p-3 text-xs">
              <div>
                <span className="text-muted block">Fabric</span>
                <span className="font-medium text-burgundy">{prod.fabric}</span>
              </div>
              <div>
                <span className="text-muted block">Weaving Style</span>
                <span className="font-medium text-charcoal">{prod.weavingStyle}</span>
              </div>
              <div>
                <span className="text-muted block">Motifs</span>
                <span className="font-medium text-charcoal">{prod.motifs.join(', ')}</span>
              </div>
              <div>
                <span className="text-muted block">Availability</span>
                <span className="font-medium text-emerald-800 inline-flex items-center gap-1">
                  {prod.stock > 0 && <Check className="w-3.5 h-3.5" />} {prod.stock > 0 ? `${prod.stock} in stock` : 'Out of Stock'}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex gap-2.5">
              <AddToCartButton product={prod} className="flex-1 py-3.5" />
              <WishlistButton productId={prod.id} productName={prod.name} className="w-12 h-12" />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={prod.stock < 1}
                onClick={async () => {
                  if(!await addToCart(prod, 1))return;
                  closeQuickView();
                  navigate('/checkout');
                }}
                className="py-2.5 border border-burgundy text-burgundy text-xs uppercase tracking-widest hover:bg-burgundy hover:text-ivory transition-colors"
              >
                Buy Now
              </button>
              <Link
                to={`/product/${prod.slug}`}
                onClick={closeQuickView}
                className="text-center py-2.5 border border-champagne text-charcoal text-xs uppercase tracking-widest hover:border-burgundy transition-colors"
              >
                Full Details
              </Link>
            </div>

            {prod.customisable && (
              <button
                type="button"
                onClick={() => {
                  closeQuickView();
                  navigate(`/custom-design?base=${prod.id}`);
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-beige border border-gold/60 text-burgundy text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Customise This Design</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
