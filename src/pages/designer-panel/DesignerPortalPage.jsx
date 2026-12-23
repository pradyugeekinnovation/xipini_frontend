import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  UploadCloud,
  CheckCircle2,
  Wallet,
  LogIn,
  UserPlus,
  LayoutDashboard,
  ShieldCheck,
} from 'lucide-react';
import { PageTransition } from '../../components/animations/PageTransition';
import { RevealText } from '../../components/animations/RevealText';
import { ScrollReveal, ScrollStaggerGrid } from '../../components/animations/ScrollReveal';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';

const PORTAL_STEPS = [
  {
    step: '01',
    icon: UserPlus,
    title: 'Apply Online',
    desc: 'Submit your atelier details, Assam weaving cluster, bio, and lookbook portfolio in 3 guided steps.',
  },
  {
    step: '02',
    icon: ShieldCheck,
    title: 'Curator Verification',
    desc: 'Our xipini Admin Curator reviews handloom authenticity, sets your commission %, and approves your studio.',
  },
  {
    step: '03',
    icon: UploadCloud,
    title: 'Upload Your Designs',
    desc: 'Publish Muga, Pat, Eri, and Bridal Mekhela Sadors. Approved pieces appear instantly on the storefront.',
  },
  {
    step: '04',
    icon: Wallet,
    title: 'Manage Orders & Earn',
    desc: 'Update loom production stages, track analytics, and request payouts directly from your Designer Studio.',
  },
];

export function DesignerPortalPage() {
  const { user } = useAuth();
  const { approvedDesigners } = useStore();

  return (
    <PageTransition pageTitle="Designer Portal">
      {/* Hero Banner */}
      <section className="relative store-section bg-burgundy text-ivory overflow-hidden">
        <img
          src="/images/weaver-loom.jpg"
          alt="xipini Designer Portal"
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ">
          <div className="max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 border border-gold/50 bg-[#4A1223]/80 px-4 py-1.5 text-[11px] uppercase tracking-[0.26em] text-gold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>xipini Designer Portal</span>
            </div>
            <RevealText as="h1" className="font-display text-4xl md:text-5xl text-ivory leading-tight">
              Your Atelier Studio on Assam’s Luxury Stage
            </RevealText>
            <p className="font-editorial text-xl text-champagne max-w-2xl leading-relaxed">
              Join {approvedDesigners.length}+ verified Assamese weaving houses across Sualkuchi,
              Jorhat, Majuli, Sibsagar, and Guwahati. Upload creations, receive custom bridal briefs,
              and grow globally.
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              {user?.role === 'designer' ? (
                <Link
                  to="/designer/dashboard"
                  className="inline-flex items-center gap-2 px-7 py-3.5 bg-gold text-charcoal text-xs uppercase tracking-[0.2em] font-semibold hover:bg-ivory transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Open My Designer Dashboard</span>
                </Link>
              ) : (
                <>
                  <Link
                    to="/designer/login"
                    className="inline-flex items-center gap-2 px-7 py-3.5 bg-gold text-charcoal text-xs uppercase tracking-[0.2em] font-semibold hover:bg-ivory transition-colors"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Designer Login</span>
                  </Link>
                  <Link
                    to="/designer/register"
                    className="inline-flex items-center gap-2 px-7 py-3.5 border border-gold/80 text-ivory text-xs uppercase tracking-[0.2em] hover:bg-gold hover:text-charcoal transition-colors"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Apply to Join xipini</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* How the Designer Portal Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 store-section">
        <ScrollReveal className="text-center max-w-2xl mx-auto store-heading">
          <p className="text-xs uppercase tracking-[0.26em] text-gold-dark font-semibold">
            Seamless Onboarding
          </p>
          <h2 className="font-display text-3xl md:text-4xl text-burgundy mt-2">
            How Selling on xipini Works
          </h2>
        </ScrollReveal>

        <ScrollStaggerGrid stagger={0.08} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PORTAL_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                data-gsap-item
                className="bg-white border border-champagne p-6 space-y-3 ornamental-frame"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-widest text-gold-dark">
                    STEP {item.step}
                  </span>
                  <Icon className="w-5 h-5 text-burgundy" />
                </div>
                <h3 className="font-display text-xl text-burgundy">{item.title}</h3>
                <p className="text-xs text-secondary leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </ScrollStaggerGrid>

        <div className="mt-7 bg-beige border border-gold/60 p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <CheckCircle2 className="w-7 h-7 text-burgundy shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display text-2xl text-burgundy">
                Ready to showcase your Mekhela Sador collection?
              </h3>
              <p className="text-sm text-secondary mt-1">
                Apply now and have our Admin team approve your atelier live in the Admin Dashboard → Apply Designer List.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/designer/register"
              className="px-6 py-3 bg-burgundy text-ivory text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors"
            >
              Apply as Designer
            </Link>
            <Link
              to="/designer/login"
              className="px-6 py-3 border border-burgundy text-burgundy text-xs uppercase tracking-widest hover:bg-white transition-colors"
            >
              Designer Login
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
