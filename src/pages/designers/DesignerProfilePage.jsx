import React, { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Star, Award, Heart, Sparkles, Instagram, Globe } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { PageTransition } from '../../components/animations/PageTransition';
import { LivePhotoVideo } from '../../components/animations/LivePhotoVideo';
import { ProductGrid } from '../../components/product/ProductGrid';
import { Modal } from '../../components/common/Modal';
import { FormInput } from '../../components/common/FormInput';
import toast from 'react-hot-toast';

export function DesignerProfilePage() {
  const { slug } = useParams();
  const {
    approvedDesigners,
    approvedProducts,
    reviews,
    followedDesigners,
    toggleFollowDesigner,
    submitCustomRequest,
  } = useStore();

  const designer = approvedDesigners.find((d) => d.slug === slug);
  const [fabricFilter, setFabricFilter] = useState('All');
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryForm, setEnquiryForm] = useState({ name: '', email: '', notes: '' });

  const designerProducts = useMemo(() => {
    if (!designer) return [];
    const list = approvedProducts.filter((p) => p.designerId === designer.id);
    if (fabricFilter === 'All') return list;
    return list.filter((p) => p.fabric === fabricFilter);
  }, [designer, approvedProducts, fabricFilter]);

  const designerReviews = useMemo(
    () => (designer ? reviews.filter((r) => r.designerId === designer.id && r.status === 'Approved') : []),
    [designer, reviews]
  );

  if (!designer) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h2 className="font-display text-3xl text-burgundy">Atelier Not Found</h2>
        <p className="text-sm text-secondary">This designer profile is either pending review or unavailable.</p>
        <Link to="/designers" className="inline-block px-6 py-3 bg-burgundy text-ivory text-xs uppercase tracking-widest">
          Back to Designers
        </Link>
      </div>
    );
  }

  const isFollowing = followedDesigners.includes(designer.id);
  const fabrics = ['All', ...new Set(approvedProducts.filter((p) => p.designerId === designer.id).map((p) => p.fabric))];

  const handleEnquiry = async (e) => {
    e.preventDefault();
    const submitted=await submitCustomRequest({kind:'brief',customerName:enquiryForm.name,email:enquiryForm.email,
      fabric:'Muga Silk',instructions:enquiryForm.notes,assignedDesignerId:designer.id});
    if(!submitted)return;
    setEnquiryOpen(false);
    setEnquiryForm({ name: '', email: '', notes: '' });
  };

  return (
    <PageTransition pageTitle={designer.labelName}>
      {/* Cover Banner */}
      <section className="relative h-64 md:h-80 bg-burgundy overflow-hidden">
        <img
          src={designer.coverImage}
          alt={designer.labelName}
          className="w-full h-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/30 to-transparent" />
      </section>

      {/* Profile Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 relative z-10 pb-6 md:pb-9">
        <div className="bg-white border border-champagne p-6 md:p-8 shadow-luxury grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-3 flex justify-center lg:justify-start">
            <LivePhotoVideo
              src={designer.avatar}
              secondarySrc={designer.coverImage}
              alt={designer.labelName}
              className="w-40 h-44 border-2 border-gold shadow-md"
              badgePosition="bottom-left"
            />
          </div>

          <div className="lg:col-span-6 space-y-3">
            <div className="flex flex-wrap items-center gap-3 text-xs text-gold-dark uppercase tracking-widest font-semibold">
              <span>{designer.specialisation}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {designer.city}, Assam
              </span>
            </div>
            <h1 className="font-display text-3xl md:text-4xl text-burgundy">{designer.labelName}</h1>
            <p className="text-sm text-secondary">Lead Artisan & Designer: {designer.name}</p>
            <p className="text-sm text-charcoal leading-relaxed">{designer.story || designer.bio}</p>

            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-secondary">
              <span className="inline-flex items-center gap-1">
                <Award className="w-4 h-4 text-gold" /> {designer.yearsExperience} Years Craft Heritage
              </span>
              {designer.rating > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Star className="w-4 h-4 fill-gold text-gold-dark" /> {designer.rating} ({designer.reviewCount} reviews)
                </span>
              )}
              <span>{designer.followers.toLocaleString('en-IN')} Patrons Following</span>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {designer.signatureMotifs.map((m) => (
                <span key={m} className="px-2.5 py-1 bg-beige border border-champagne text-[11px] text-burgundy">
                  Motif: {m}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-3 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => toggleFollowDesigner(designer.id)}
              className={`w-full py-3 px-4 border text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-colors ${
                isFollowing
                  ? 'bg-burgundy text-ivory border-burgundy'
                  : 'bg-white text-burgundy border-burgundy hover:bg-beige'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFollowing ? 'fill-gold text-gold' : ''}`} />
              <span>{isFollowing ? 'Following Atelier' : 'Follow Atelier'}</span>
            </button>

            <button
              type="button"
              onClick={() => setEnquiryOpen(true)}
              className="w-full py-3 px-4 bg-gold text-charcoal text-xs uppercase tracking-widest font-semibold hover:bg-burgundy hover:text-ivory transition-colors flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Request Custom Design</span>
            </button>

            <div className="flex items-center justify-center gap-4 pt-2 text-xs text-muted">
              {designer.socialLinks?.instagram && (
                <span className="inline-flex items-center gap-1"><Instagram className="w-3.5 h-3.5 text-burgundy" /> {designer.socialLinks.instagram}</span>
              )}
              {designer.socialLinks?.website && (
                <span className="inline-flex items-center gap-1"><Globe className="w-3.5 h-3.5 text-burgundy" /> {designer.socialLinks.website}</span>
              )}
            </div>
          </div>
        </div>

        {/* Filterable Designs */}
        <div className="mt-7">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <h2 className="font-display text-2xl md:text-3xl text-burgundy">
              Approved Collection ({designerProducts.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              {fabrics.map((fab) => (
                <button
                  key={fab}
                  type="button"
                  onClick={() => setFabricFilter(fab)}
                  className={`px-3.5 py-1.5 text-xs uppercase tracking-wider border ${
                    fabricFilter === fab
                      ? 'bg-burgundy text-ivory border-burgundy'
                      : 'bg-white text-charcoal border-champagne'
                  }`}
                >
                  {fab}
                </button>
              ))}
            </div>
          </div>

          <ProductGrid products={designerProducts} emptyTitle="No approved weaves in this category yet" />
        </div>

        {/* Reviews */}
        {designerReviews.length > 0 && (
          <div className="store-divider border-t border-champagne">
            <h3 className="font-display text-2xl text-burgundy mb-6">Patron Appreciations</h3>
            <div className="grid md:grid-cols-2 gap-6">
              {designerReviews.map((rev) => (
                <div key={rev.id} className="bg-white border border-champagne p-5 space-y-2">
                  <div className="flex items-center gap-1 text-gold-dark">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-gold" />
                    ))}
                  </div>
                  <p className="font-editorial italic text-lg text-charcoal">"{rev.comment}"</p>
                  <p className="text-xs text-muted">
                    {rev.customerName} ({rev.city}) • {rev.productName}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <Modal
        isOpen={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        title={`Request Custom Weave — ${designer.labelName}`}
        subtitle="Send your occasion, colour preference, and motif notes directly to the atelier."
      >
        <form onSubmit={handleEnquiry} className="space-y-4">
          <FormInput
            label="Your Name"
            required
            value={enquiryForm.name}
            onChange={(e) => setEnquiryForm({ ...enquiryForm, name: e.target.value })}
          />
          <FormInput
            label="Email"
            type="email"
            required
            value={enquiryForm.email}
            onChange={(e) => setEnquiryForm({ ...enquiryForm, email: e.target.value })}
          />
          <FormInput
            label="Custom Weaving Brief"
            as="textarea"
            rows={4}
            required
            value={enquiryForm.notes}
            onChange={(e) => setEnquiryForm({ ...enquiryForm, notes: e.target.value })}
            placeholder="Describe fabric, colour palette, motifs, or bridal date..."
          />
          <button
            type="submit"
            className="w-full py-3 bg-burgundy text-ivory text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors"
          >
            Submit Atelier Enquiry
          </button>
        </form>
      </Modal>
    </PageTransition>
  );
}
