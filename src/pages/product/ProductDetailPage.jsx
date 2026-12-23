import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ChevronDown,
  Maximize2,
  Minus,
  Plus,
  Sparkles,
  Star,
  Truck,
  ShieldCheck,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useCart } from '../../context/CartContext';
import { PageTransition } from '../../components/animations/PageTransition';
import { LivePhotoVideo } from '../../components/animations/LivePhotoVideo';
import { AddToCartButton } from '../../components/product/AddToCartButton';
import { WishlistButton } from '../../components/product/WishlistButton';
import { ProductCard } from '../../components/product/ProductCard';
import { Modal } from '../../components/common/Modal';
import { calcDiscountedPrice, formatINR } from '../../utils/formatters';

export function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const {
    approvedProducts,
    approvedDesigners: designers, catalogLoading, catalogError,
    reviews,
    addReview,
    recentlyViewedIds,
    markProductViewed,
  } = useStore();
  const { addToCart } = useCart();
  const {customers:[viewer]}=useStore();

  const product = approvedProducts.find((p) => p.slug === slug);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState('details');
  const [reviewForm, setReviewForm] = useState({ name: '', city: '', rating: 5, comment: '' });

  useEffect(() => {
    if (product) {
      markProductViewed(product.id);
      setActiveImg(0);
      setQty(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id,viewer?.id]);

  const designer = useMemo(
    () => (product ? designers.find((d) => d.id === product.designerId) : null),
    [product, designers]
  );

  const productReviews = useMemo(
    () => (product ? reviews.filter((r) => r.productId === product.id && r.status === 'Approved') : []),
    [product, reviews]
  );

  const moreFromDesigner = useMemo(
    () =>
      product
        ? approvedProducts.filter((p) => p.designerId === product.designerId && p.id !== product.id).slice(0, 4)
        : [],
    [product, approvedProducts]
  );

  const youMayLike = useMemo(
    () =>
      product
        ? approvedProducts.filter((p) => p.id !== product.id && p.collection === product.collection).slice(0, 4)
        : [],
    [product, approvedProducts]
  );

  const recentlyViewed = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => approvedProducts.find((p) => p.id === id))
        .filter((p) => p && p.id !== product?.id)
        .slice(0, 4),
    [recentlyViewedIds, approvedProducts, product]
  );

  if (!product && (catalogLoading || catalogError)) return <p className="p-10" role="status">{catalogError || 'Loading product...'}</p>;
  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h2 className="font-display text-3xl text-burgundy">Piece Not Found</h2>
        <p className="text-sm text-secondary">
          This weave may have been archived or is currently awaiting curator approval.
        </p>
        <Link
          to="/collections/general"
          className="inline-block px-6 py-3 bg-burgundy text-ivory text-xs uppercase tracking-widest"
        >
          Browse Collections
        </Link>
      </div>
    );
  }

  const finalPrice = calcDiscountedPrice(product.price, product.discount);
  const images = product.images?.length ? product.images : ['/images/muga-gold-sador.jpg'];

  const accordions = [
    {
      id: 'details',
      title: 'Product Details & Weaving',
      body: `${product.description} Weaving technique: ${product.weavingStyle}. Motifs: ${product.motifs.join(', ')}. Includes matching unstitched blouse piece.`,
    },
    {
      id: 'craft',
      title: 'Fabric & Craftsmanship',
      body: product.craftsmanship,
    },
    {
      id: 'care',
      title: 'Care Instructions',
      body: product.careInstructions,
    },
    {
      id: 'shipping',
      title: 'Shipping & Loom Dispatch',
      body: `Complimentary insured dispatch across India above ₹15,000. Estimated preparation & weave dispatch: ${product.productionDays} days.`,
    },
    {
      id: 'returns',
      title: 'Return & Exchange Policy',
      body: '7-day unworn exchange with intact GI Silk Mark tags. Custom-commissioned weaves are non-returnable unless damaged in transit.',
    },
  ];

  const handleReviewSubmit = async e=>{
    e.preventDefault();
    if(await addReview({productId:product.id,rating:reviewForm.rating,comment:reviewForm.comment}))
      setReviewForm({rating:5,comment:''});
  };

  return (
    <PageTransition pageTitle={product.name}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 store-section">
        {/* Breadcrumb */}
        <nav className="text-xs text-muted mb-6 flex items-center gap-2">
          <Link to="/" className="hover:text-burgundy">Home</Link>
          <span>/</span>
          <Link to="/collections/general" className="hover:text-burgundy">{product.collection}</Link>
          <span>/</span>
          <span className="text-burgundy font-medium truncate">{product.name}</span>
        </nav>

        <div className="grid lg:grid-cols-12 gap-10">
          {/* Left Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-[3/4] overflow-hidden border border-champagne bg-beige group">
              <LivePhotoVideo
                src={images[activeImg] || images[0]}
                secondarySrc={images[(activeImg + 1) % images.length]}
                alt={product.name}
                className="w-full h-full"
                badgePosition="bottom-left"
              />
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Open full-screen view"
                className="absolute bottom-4 right-4 z-20 bg-ivory/90 border border-gold/50 p-2.5 text-burgundy hover:bg-gold hover:text-charcoal transition-colors"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {images.map((src, i) => (
                  <button
                    key={src + i}
                    type="button"
                    onClick={() => setActiveImg(i)}
                    className={`aspect-[3/4] overflow-hidden border ${
                      activeImg === i ? 'border-burgundy ring-1 ring-gold' : 'border-champagne opacity-75'
                    }`}
                  >
                    <img src={src} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Product Specs */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex items-center justify-between text-xs uppercase tracking-widest text-gold-dark font-semibold">
                <span>{product.collection}</span>
                <span>SKU: {product.sku}</span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl text-burgundy mt-2 leading-tight">
                {product.name}
              </h1>
              {designer && (
                <Link
                  to={`/designers/${designer.slug}`}
                  className="inline-block mt-2 text-sm text-charcoal hover:text-burgundy underline decoration-gold"
                >
                  Woven by {designer.labelName} • {designer.city}
                </Link>
              )}
            </div>

            <div className="flex items-center gap-4 pb-4 border-b border-champagne">
              <span className="font-display text-3xl text-burgundy font-semibold">
                {formatINR(finalPrice)}
              </span>
              {product.discount > 0 && (
                <>
                  <span className="text-base line-through text-muted">
                    {formatINR(product.price)}
                  </span>
                  <span className="bg-burgundy text-ivory text-[11px] uppercase px-2 py-0.5">
                    Save {product.discount}%
                  </span>
                </>
              )}
              {product.rating > 0 && (
                <span className="ml-auto inline-flex items-center gap-1 text-sm">
                  <Star className="w-4 h-4 fill-gold text-gold-dark" /> {product.rating} ({productReviews.length})
                </span>
              )}
            </div>

            <p className="text-sm text-charcoal leading-relaxed">{product.description}</p>

            {/* Quick Spec Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-beige/60 border border-champagne p-4 text-xs">
              <div>
                <span className="text-muted block">Fabric</span>
                <span className="font-semibold text-burgundy">{product.fabric}</span>
              </div>
              <div>
                <span className="text-muted block">Colour</span>
                <span className="font-semibold">{product.colour}</span>
              </div>
              <div>
                <span className="text-muted block">Weave</span>
                <span className="font-semibold">{product.weavingStyle}</span>
              </div>
              <div>
                <span className="text-muted block">Stock</span>
                <span className="font-semibold text-emerald-800">
                  {product.stock > 0 ? `${product.stock} available` : 'Out of Stock'}
                </span>
              </div>
            </div>

            {/* Qty & Actions */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-champagne bg-white h-12">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="px-3.5 h-full hover:bg-beige"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-sm font-medium">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                    className="px-3.5 h-full hover:bg-beige"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <AddToCartButton product={product} qty={qty} className="flex-1 h-12 text-xs" />
                <WishlistButton productId={product.id} productName={product.name} className="w-12 h-12" />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={product.stock < qty}
                  onClick={async () => {
                    if(!await addToCart(product, qty))return;
                    navigate('/checkout');
                  }}
                  className="py-3.5 border border-burgundy text-burgundy text-xs uppercase tracking-widest font-medium hover:bg-burgundy hover:text-ivory transition-colors"
                >
                  Buy Now
                </button>
                {product.customisable && (
                  <button
                    type="button"
                    onClick={() => navigate(`/custom-design?base=${product.id}`)}
                    className="py-3.5 bg-beige border border-gold text-burgundy text-xs uppercase tracking-widest font-medium hover:bg-gold hover:text-charcoal transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Customise This Design</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-5 text-xs text-secondary pt-2">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-gold-dark" /> Silk Mark Provenance Certificate
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-gold-dark" /> Delivery included &middot; Check PIN at checkout
              </span>
            </div>

            {/* Expandable Accordions */}
            <div className="divide-y divide-champagne border-y border-champagne">
              {accordions.map((acc) => {
                const isOpen = openAccordion === acc.id;
                return (
                  <div key={acc.id}>
                    <button
                      type="button"
                      onClick={() => setOpenAccordion(isOpen ? '' : acc.id)}
                      className="w-full py-3.5 flex items-center justify-between text-left text-xs uppercase tracking-widest font-semibold text-burgundy"
                    >
                      <span>{acc.title}</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {isOpen && (
                      <p className="pb-4 text-sm text-secondary leading-relaxed">{acc.body}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* More from Designer */}
        {moreFromDesigner.length > 0 && (
          <section className="store-divider border-t border-champagne">
            <h2 className="font-display text-2xl md:text-3xl text-burgundy mb-6">
              More from {product.designerName}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {moreFromDesigner.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* You May Also Like */}
        {youMayLike.length > 0 && (
          <section className="store-divider border-t border-champagne">
            <h2 className="font-display text-2xl md:text-3xl text-burgundy mb-6">
              You May Also Like
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {youMayLike.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* Recently Viewed */}
        {recentlyViewed.length > 0 && (
          <section className="store-divider border-t border-champagne">
            <h2 className="font-display text-2xl md:text-3xl text-burgundy mb-6">
              Recently Viewed
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recentlyViewed.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* Customer Reviews */}
        <section className="store-divider border-t border-champagne grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-2xl text-burgundy">
              Patron Reviews ({productReviews.length})
            </h2>
            {productReviews.length === 0 ? (
              <p className="text-sm text-muted">Be the first patron to review this weave.</p>
            ) : (
              productReviews.map((r) => (
                <div key={r.id} className="bg-white border border-champagne p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-gold-dark">
                      {Array.from({ length: r.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-gold" />
                      ))}
                    </div>
                    <span className="text-xs text-muted">{r.date}</span>
                  </div>
                  <p className="text-sm text-charcoal">{r.comment}</p>
                  <p className="text-xs text-burgundy font-medium">
                    {r.customerName} — {r.city}
                  </p>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handleReviewSubmit}
            className="lg:col-span-5 bg-white border border-champagne p-6 space-y-4 h-fit"
          >
            <h3 className="font-display text-xl text-burgundy">Leave a Review</h3>
            <p className="text-xs text-secondary">Signed-in customers can review delivered purchases. Your first name appears after approval.</p>
            <div>
              <select
                value={reviewForm.rating}
                onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                className="w-full border border-champagne px-3 py-2 text-sm bg-white"
              >
                <option value={5}>5 Stars</option>
                <option value={4}>4 Stars</option>
                <option value={3}>3 Stars</option>
              </select>
            </div>
            <textarea
              rows={3}
              required
              placeholder="Share how the silk drapes and feels..."
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              className="w-full border border-champagne px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full py-2.5 bg-burgundy text-ivory text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors"
            >
              Submit for review
            </button>
          </form>
        </section>
      </div>

      {/* Fullscreen Lightbox */}
      <Modal
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        title={product.name}
        maxWidth="max-w-3xl"
      >
        <img
          src={images[activeImg] || images[0]}
          alt={product.name}
          className="w-full max-h-[75vh] object-contain mx-auto"
        />
      </Modal>
    </PageTransition>
  );
}
