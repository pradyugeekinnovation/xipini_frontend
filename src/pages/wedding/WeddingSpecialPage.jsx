import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, Sparkles, ArrowRight } from 'lucide-react';
import { PageTransition } from '../../components/animations/PageTransition';
import { RevealText } from '../../components/animations/RevealText';
import { ParallaxImage } from '../../components/animations/ParallaxImage';
import { MagneticButton } from '../../components/animations/MagneticButton';
import { ProductGrid } from '../../components/product/ProductGrid';
import { FormInput } from '../../components/common/FormInput';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { calcDiscountedPrice } from '../../utils/formatters';
import toast from 'react-hot-toast';

const BRIDAL_CATEGORIES = [
  'All Bridal',
  'Bridal Mekhela Sador',
  'Engagement',
  'Reception',
  'Wedding Guest',
  'Bridesmaid',
  'Family Wedding',
  'Custom Bridal Designs',
];

export function WeddingSpecialPage() {
  const { approvedProducts, publicStudios:approvedDesigners, submitWeddingConsultation } = useStore();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [activeCat, setActiveCat] = useState('All Bridal');
  const [maxPrice, setMaxPrice] = useState(120000);
  const [consultSent, setConsultSent] = useState(false);

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    weddingDate: '',
    preferredFabric: 'Muga Silk',
    preferredColour: 'Deep Burgundy & Antique Gold',
    budget: '₹50,000 – ₹85,000',
    preferredDesignerId: '',
    requirements: '',
  });

  useEffect(() => {
    const c = searchParams.get('cat');
    if (c && BRIDAL_CATEGORIES.includes(c)) setActiveCat(c);
  }, [searchParams]);

  const weddingProducts = useMemo(() => {
    const pool = approvedProducts.filter(
      (p) => p.collectionSlug === 'wedding-special' || p.collection === 'Wedding Special' || p.occasion.toLowerCase().includes('wedding')
    );
    return pool.filter((p) => {
      if (calcDiscountedPrice(p.price, p.discount) > maxPrice) return false;
      if (activeCat !== 'All Bridal' && p.category !== activeCat && p.subCategory !== activeCat) {
        return false;
      }
      return true;
    });
  }, [approvedProducts, activeCat, maxPrice]);

  const handleConsultSubmit = async (e) => {
    e.preventDefault();
    if(!await submitWeddingConsultation(form))return;
    setConsultSent(true);
    toast.success('Wedding consultation requested with xipini Bridal Concierge');
  };

  return (
    <PageTransition pageTitle="Wedding Special">
      {/* Hero */}
      <section className="bg-burgundy text-ivory store-section relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-y-6 gap-x-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs uppercase tracking-[0.28em] text-gold font-semibold">
              xipini Bridal Trousseau
            </p>
            <RevealText as="h1" className="font-display text-4xl md:text-5xl text-ivory leading-tight">
              Celebrate Your Forever in the Elegance of Assam.
            </RevealText>
            <p className="font-editorial text-xl text-champagne leading-relaxed">
              Heirloom Kesa Pat, pure Som Muga, and heavy Kingkhap bridal sets woven for Joran,
              Biya, Reception, and your entire family celebration.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <MagneticButton to="/custom-design" variant="gold">
                <Sparkles className="w-4 h-4" />
                <span>Design Your Bridal Look</span>
              </MagneticButton>
              <a
                href="#consultation"
                className="px-6 py-3.5 border border-gold/70 text-ivory text-xs uppercase tracking-[0.2em] hover:bg-gold hover:text-charcoal transition-colors"
              >
                Book Consultation
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <ParallaxImage
              src="/images/bridal-mekhela.jpg"
              alt="Assamese Bridal Mekhela Sador"
              className="aspect-[4/5] max-h-[540px] border border-gold/40"
            />
          </div>
        </div>
      </section>

      {/* 7 Bridal Categories & Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 store-section">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 mb-5 border-b border-champagne">
          <div className="flex flex-wrap gap-2">
            {BRIDAL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCat(cat)}
                className={`px-3.5 py-2 text-xs uppercase tracking-wider border transition-colors ${
                  activeCat === cat
                    ? 'bg-burgundy text-ivory border-burgundy'
                    : 'bg-white text-charcoal border-champagne hover:border-burgundy'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs shrink-0">
            <span className="text-secondary uppercase tracking-wider">Budget up to:</span>
            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="border border-champagne bg-white px-3 py-2 focus:outline-none focus:border-burgundy"
            >
              <option value={120000}>All Bridal Prices</option>
              <option value={40000}>Under ₹40,000</option>
              <option value={60000}>Under ₹60,000</option>
              <option value={85000}>Under ₹85,000</option>
            </select>
          </div>
        </div>

        <ProductGrid
          products={weddingProducts}
          emptyTitle="No bridal weaves in this range"
          onReset={() => {
            setActiveCat('All Bridal');
            setMaxPrice(120000);
          }}
        />
      </section>

      {/* Wedding Consultation Form */}
      <section id="consultation" className="bg-beige/80 border-t border-champagne store-section">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center store-heading space-y-2">
            <p className="text-xs uppercase tracking-[0.26em] text-gold-dark font-semibold">
              Bespoke Bridal Concierge
            </p>
            <h2 className="font-display text-3xl md:text-4xl text-burgundy">
              Request a Wedding Consultation
            </h2>
            <p className="font-editorial text-xl text-charcoal">
              Coordinate custom bridal Muga & Kesa Pat looms directly with Assam’s master designers.
            </p>
          </div>

          {consultSent ? (
            <div className="bg-white border border-gold p-10 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-800 mx-auto" />
              <h3 className="font-display text-2xl text-burgundy">Consultation Requested</h3>
              <p className="text-sm text-secondary max-w-md mx-auto">
                Your wedding inquiry has been logged in our Bridal Concierge queue and your Customer Dashboard.
              </p>
              <div className="flex justify-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => setConsultSent(false)}
                  className="px-5 py-2.5 border border-burgundy text-burgundy text-xs uppercase tracking-widest"
                >
                  Submit Another Request
                </button>
                <Link
                  to="/account/dashboard?tab=wedding"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-burgundy text-ivory text-xs uppercase tracking-widest"
                >
                  <span>View in Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleConsultSubmit}
              className="bg-white border border-champagne p-6 md:p-8 shadow-luxury space-y-5"
            >
              <div className="grid sm:grid-cols-3 gap-4">
                <FormInput
                  label="Bride / Patron Name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
                <FormInput
                  label="Email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
                <FormInput
                  label="Phone / WhatsApp"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <FormInput
                  label="Wedding Date"
                  type="date"
                  required
                  value={form.weddingDate}
                  onChange={(e) => setForm({ ...form, weddingDate: e.target.value })}
                />
                <FormInput
                  label="Preferred Silk"
                  as="select"
                  value={form.preferredFabric}
                  onChange={(e) => setForm({ ...form, preferredFabric: e.target.value })}
                >
                  <option>Muga Silk</option>
                  <option>Kesa Pat Silk</option>
                  <option>Nuni Pat Silk</option>
                  <option>Muga & Pat Trousseau Combo</option>
                </FormInput>
                <FormInput
                  label="Budget Range"
                  as="select"
                  value={form.budget}
                  onChange={(e) => setForm({ ...form, budget: e.target.value })}
                >
                  <option>₹35,000 – ₹50,000</option>
                  <option>₹50,000 – ₹85,000</option>
                  <option>₹85,000 – ₹1,50,000+</option>
                </FormInput>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <FormInput
                  label="Preferred Colour Palette"
                  value={form.preferredColour}
                  onChange={(e) => setForm({ ...form, preferredColour: e.target.value })}
                />
                <FormInput
                  label="Preferred Designer (Optional)"
                  as="select"
                  value={form.preferredDesignerId}
                  onChange={(e) => setForm({ ...form, preferredDesignerId: e.target.value })}
                >
                  <option value="">Recommend Best Bridal Atelier</option>
                  {approvedDesigners.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.labelName} ({d.city})
                    </option>
                  ))}
                </FormInput>
              </div>

              <FormInput
                label="Special Bridal Requirements"
                as="textarea"
                rows={3}
                value={form.requirements}
                onChange={(e) => setForm({ ...form, requirements: e.target.value })}
                placeholder="Tell us about Joran / Biya / Reception ceremonies, heirloom motifs, or family matching sets..."
              />

              <button
                type="submit"
                className="w-full py-3.5 bg-burgundy text-ivory text-xs uppercase tracking-[0.22em] hover:bg-gold hover:text-charcoal transition-colors"
              >
                Submit Bridal Consultation Request
              </button>
            </form>
          )}
        </div>
      </section>
    </PageTransition>
  );
}
