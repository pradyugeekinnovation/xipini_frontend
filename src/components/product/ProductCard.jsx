import React from 'react';
import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { calcDiscountedPrice, formatINR } from '../../utils/formatters';
import { WishlistButton } from './WishlistButton';
import { AddToCartButton } from './AddToCartButton';
import { LivePhotoVideo } from '../animations/LivePhotoVideo';
import { useUI } from '../../context/UIContext';
import { useStore } from '../../context/StoreContext';

function tiltProduct(e) {
  if (e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const card = e.currentTarget;
  const bounds = card.getBoundingClientRect();
  const x = (e.clientX - bounds.left) / bounds.width - 0.5;
  const y = (e.clientY - bounds.top) / bounds.height - 0.5;
  card.style.setProperty('--tilt-x', (-y * 5) + 'deg');
  card.style.setProperty('--tilt-y', (x * 6) + 'deg');
}

export function ProductCard({ product, dark = false }) {
  const { openQuickView, setCursorLabel, setCursorActive } = useUI();
  const { approvedDesigners: designers } = useStore();

  const designer = designers.find((d) => d.id === product.designerId);
  const finalPrice = calcDiscountedPrice(product.price, product.discount);
  const primaryImg = product.images?.[0] || '/images/muga-gold-sador.jpg';
  const secondaryImg = product.images?.[1] || primaryImg;

  return (
    <article
      onPointerMove={tiltProduct}
      className={`product-piece group relative flex flex-col border transition-all duration-500 ${
        dark
          ? 'bg-[#210C13] border-gold/25 hover:border-gold text-ivory'
          : 'bg-white border-champagne/70 hover:border-gold text-charcoal'
      }`}
    >
      {/* Image Frame */}
      <div className="relative aspect-[3/4] overflow-hidden bg-beige">
        <Link
          to={`/product/${product.slug}`}
          className="block h-full"
          onMouseEnter={() => {
            setCursorLabel('View');
            setCursorActive(true);
          }}
          onMouseLeave={() => {
            setCursorLabel('');
            setCursorActive(false);
          }}
        >
          <LivePhotoVideo
            src={primaryImg}
            secondarySrc={secondaryImg}
            alt={product.name}
            className="w-full h-full"
            stopLinkOnFirstTap
            badgePosition="bottom-right"
          />
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {product.isLimitedEdition && (
            <span className="bg-charcoal/90 text-gold border border-gold/50 text-[10px] uppercase tracking-widest px-2.5 py-0.5">
              Limited Edition
            </span>
          )}
          {product.isNewArrival && (
            <span className="bg-burgundy text-ivory text-[10px] uppercase tracking-widest px-2.5 py-0.5">
              New Arrival
            </span>
          )}
          {product.isBestSeller && !product.isNewArrival && (
            <span className="bg-gold text-charcoal text-[10px] uppercase tracking-widest px-2.5 py-0.5 font-medium">
              Bestseller
            </span>
          )}
          {product.discount > 0 && (
            <span className="bg-ivory/95 text-burgundy text-[10px] uppercase tracking-widest px-2 py-0.5 font-semibold border border-champagne">
              -{product.discount}%
            </span>
          )}
        </div>

        {/* Wishlist Heart */}
        <div className="absolute top-3 right-3 z-10">
          <WishlistButton productId={product.id} productName={product.name} />
        </div>

        <div className="absolute left-3 bottom-3 z-10">
          <button
            type="button"
            onClick={() => openQuickView(product)}
            aria-label={`Quick view ${product.name}`}
            className="flex items-center justify-center gap-1.5 px-3 py-2.5 bg-ivory/95 text-burgundy border border-gold/40 text-[10px] uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors"
            title="Quick View"
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Quick View</span>
          </button>
        </div>
      </div>

      {/* Details */}
      <div className="p-2.5 sm:p-4 flex flex-col flex-1 justify-between space-y-2">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-wider">
            <span className={dark ? 'text-gold' : 'text-gold-dark font-medium'}>
              {product.fabric}
            </span>
            <span className={dark ? 'text-champagne' : 'text-muted'}>{product.sku}</span>
          </div>
          <Link to={`/product/${product.slug}`} className="block mt-1">
            <h3
              className={`font-display text-base leading-snug line-clamp-1 transition-colors ${
                dark ? 'text-ivory group-hover:text-gold' : 'text-burgundy group-hover:text-gold-dark'
              }`}
            >
              {product.name}
            </h3>
          </Link>
          <Link
            to={designer ? `/designers/${designer.slug}` : '/designers'}
            className={`text-xs mt-0.5 inline-block hover:underline ${
              dark ? 'text-champagne' : 'text-muted'
            }`}
          >
            by {product.designerName}
          </Link>
        </div>

        <div className="pt-2 border-t border-champagne/30 flex flex-wrap items-baseline gap-2.5">
          <span className={`font-semibold text-base ${dark ? 'text-gold' : 'text-burgundy'}`}>
            {formatINR(finalPrice)}
          </span>
          {product.discount > 0 && (
            <span className={`text-xs line-through ${dark ? 'text-champagne' : 'text-muted'}`}>
              {formatINR(product.price)}
            </span>
          )}
        </div>
      </div>
      <div className="px-2.5 pb-2.5 sm:px-4 sm:pb-4">
        <AddToCartButton product={product} className="w-full min-h-11 !px-1 !tracking-wider" />
      </div>
    </article>
  );
}
