import { JourneyCarousel } from './JourneyCarousel';
import { api } from '../../utils/api';
import { BespokeAtelier } from '../../components/collection/BespokeAtelier';
import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import {
  ArrowRight,
  Sparkles,
  Star,
  Instagram,
  CheckCircle2,
  Pause,
  Play,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { PageTransition } from '../../components/animations/PageTransition';
import { RevealText } from '../../components/animations/RevealText';
import { BridalBook } from './BridalBook';
import { LivePhotoVideo } from '../../components/animations/LivePhotoVideo';
import { ScrollReveal, ScrollStaggerGrid } from '../../components/animations/ScrollReveal';
import { MagneticButton } from '../../components/animations/MagneticButton';
import { Marquee } from '../../components/animations/Marquee';
import { CountUpNumber } from '../../components/animations/CountUpNumber';
import { KolkaDivider, JaapiMotif } from '../../components/common/AssameseMotifs';
import { CollectionReels } from '../../components/collection/CollectionReels';
import { ProductCard } from '../../components/product/ProductCard';
import { DesignerCard } from '../../components/designer/DesignerCard';
import toast from 'react-hot-toast';

const HeroSilkThreads = lazy(() => import('../../components/three/HeroSilkThreads'));
const heroPairs = [
  ['bihu-festive-sador', 'lounge-emerald-muga'],
  ['eri-contemporary', 'muga-gold-sador'],
  ['bridal-mekhela', 'pat-ivory-crimson'],
];
const FabricDrapingCanvas = lazy(() => import('../../components/three/FabricDrapingCanvas'));

gsap.registerPlugin(ScrollTrigger);

const JOURNEY_STEPS = [
  {
    step: '01',
    title: 'Golden Som & Mulberry Cocoons',
    assamese: 'মুগা আৰু পাট কোঁহ',
    desc: 'Harvested sustainably in Upper Assam’s Som groves and Sualkuchi’s heritage sericulture clusters without synthetic bleaching.',
    image: '/images/muga-gold-sador.jpg',
  },
  {
    step: '02',
    title: 'Hand-Reeled Silk Yarn',
    assamese: 'সূতা কটা আৰু ৰং',
    desc: 'Artisans draw fine strands from the cocoons and wind them together to make silk yarn strong enough for weaving.',
    image: '/images/eri-contemporary.jpg',
  },
  {
    step: '03',
    title: 'Colour from Nature',
    assamese: '\u09b8\u09c1\u09a4\u09be\u09a4 \u09f0\u0982',
    desc: 'Lac, turmeric and indigo lend the silk shades of crimson, gold and deep blue before it reaches the loom.',
    image: '/images/pat-ivory-crimson.jpg',
  },
  {
    step: '04',
    title: 'The Wooden Taat-Xaal Loom',
    assamese: 'তাঁতশালত ফুল তোলা',
    desc: 'Master weavers insert intricate Kingkhap, Jaapi, and Kolka motifs thread by thread using throw-shuttle handlooms.',
    image: '/images/weaver-loom.jpg',
  },
  {
    step: '05',
    title: 'An Heirloom Mekhela Sador',
    assamese: 'অসমীয়া শিপিনীৰ সৃষ্টি',
    desc: 'Finished with hand-knotted tassels, GI Silk Mark certification, and wrapped in breathable unbleached muslin.',
    image: '/images/hero-mekhela.jpg',
  },
];

const SOCIAL_GALLERY = [
  { img: '/images/hero-mekhela.jpg', tag: '@ananyasualkuchi', caption: 'Golden Muga Morning in Guwahati' },
  { img: '/images/bridal-mekhela.jpg', tag: '@jorhatheritageweaves', caption: 'Ahom Bridal Kesa Pat' },
  { img: '/images/bihu-festive-sador.jpg', tag: '@kopoustudiotezpur', caption: 'Bohag Bihu Kopou Phool' },
  { img: '/images/pat-ivory-crimson.jpg', tag: '@brahmaputraloomhouse', caption: 'Crimson Gamusa Temple Edit' },
  { img: '/images/lounge-emerald-muga.jpg', tag: '@sibsagarkingkhap', caption: 'Premium Lounge Collector' },
  { img: '/images/eri-contemporary.jpg', tag: '@majuliericollective', caption: 'Majuli Peace Eri Silk' },
];

export function HomePage() {
  const {
    cms,
    collections,
    approvedProducts,
    approvedDesigners,
    reviews,
  } = useStore();
  const reduced = useReducedMotion();

  const homeRootRef = useRef(null);
  const heroBgRef = useRef(null);
  const [animateSilk,setAnimateSilk]=useState(false);
  useEffect(()=>{
    if(reduced||navigator.connection?.saveData)return;
    const timer=setTimeout(()=>setAnimateSilk(true),1200);
    return ()=>clearTimeout(timer);
  },[reduced]);
  const [paused, setPaused] = useState(false);
  const heroPairRef = useRef(null);
  const heroContentRef = useRef(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const highlighted = approvedProducts.filter(p => p.isBestSeller || p.isFeatured);
  const bestSellers = (highlighted.length ? highlighted : approvedProducts).slice(0,8);
  const featuredDesigners = approvedDesigners.filter((d) => d.featured);
  const specialProducts = approvedProducts.filter((p) => (p.collectionSlug || p.collection) === (p.collectionSlug ? 'special' : 'Special')).slice(0, 4);
  const loungeProducts = approvedProducts.filter((p) => p.collectionSlug === 'premium-lounge' || p.collection === 'Premium Lounge').slice(0, 3);
  const approvedReviews = reviews.filter((r) => r.status === 'Approved');

  // Master GSAP + ScrollTrigger Choreography
  useEffect(() => {
    if (reduced) return;

    const ctx = gsap.context(() => {
      // 1. Hero Entrance Timeline + Scroll-scrubbed depth parallax
      if (heroContentRef.current) {
        gsap.fromTo(
          heroContentRef.current.querySelectorAll('.hero-stagger'),
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.12,
            delay: 0.2,
            ease: 'power3.out',
          }
        );

        gsap.to(heroContentRef.current, {
          y: -48,
          ease: 'none',
          scrollTrigger: {
            trigger: heroBgRef.current.parentElement,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      if (heroBgRef.current) {
        gsap.to(heroBgRef.current, {
          yPercent: 18,
          scale: 1.09,
          ease: 'none',
          scrollTrigger: {
            trigger: heroBgRef.current.parentElement,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

    }, homeRootRef);

    return () => ctx.revert();
  }, [reduced]);

  useEffect(() => {
    if (reduced || paused) return;
    const ctx = gsap.context(() => {
      // Each pair enters after a short view of the original reel.
      const gallery = heroPairRef.current;
      if (gallery) {
        const cycle = gsap.timeline({
          repeat: -1,
          delay: 1,
          scrollTrigger: {
            trigger: gallery.closest('section'),
            start: 'top bottom',
            end: 'bottom top',
            toggleActions: 'play pause resume pause',
          },
        });
        Array.from(gallery.children).forEach((pair, index) => {
          const panels = pair.querySelectorAll('[data-panel]');
          const seam = pair.querySelector('[data-seam]');
          const sparks = pair.querySelectorAll('[data-spark]');
          const start = cycle.duration() + 1.5;
          const impact = start + 1.1;
          const tilt = [3, -3, 0][index];
          cycle
            .set(pair, { autoAlpha: 1 }, start)
            .fromTo(panels, {
              xPercent: i => i ? 110 : -110,
              rotation: i => i ? tilt : -tilt,
            }, { xPercent: 0, rotation: 0, duration: 1.1, ease: 'power1.inOut' }, start)
            .fromTo(pair.querySelectorAll('img'),
              { scale: 1.14 }, { scale: 1, duration: 2.7, ease: 'sine.out' }, start)
            .fromTo(seam, { opacity: 0, scaleY: 0.1 },
              { opacity: 1, scaleY: 1, duration: 0.24, ease: 'power2.out' }, impact)
            .to(seam, { opacity: 0, duration: 0.65 }, impact + 0.24)
            .fromTo(sparks, { x: 0, y: 0, opacity: 1, scale: 1, rotation: 45 }, {
              x: i => (i % 2 ? 1 : -1) * (45 + (i * 29) % 125),
              y: i => -35 - (i * 19) % 75,
              rotation: 180, opacity: 0, scale: 0.3,
              duration: 0.95, stagger: 0.018, ease: 'power2.out', immediateRender: false,
            }, impact)
            .to(panels, { xPercent: i => i ? 14 : -14, duration: 0.7, ease: 'sine.inOut' }, impact + 1.25)
            .to(pair, { autoAlpha: 0, duration: 0.7, ease: 'sine.inOut' }, '<');
        });
      }

    }, homeRootRef);
    return () => ctx.revert();
  }, [reduced, paused]);

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    try{await api('/newsletter',{method:'POST',body:{email:newsletterEmail.trim()}});}
    catch(error){toast.error(error.message);return;}
    setSubscribed(true);
    toast.success('Welcome to the xipini Patron Circle');
    setNewsletterEmail('');
  };

  return (
    <PageTransition>
      <div ref={homeRootRef}>
        {/* SECTION 1: CINEMATIC HERO */}
        <section className="atelier-hero relative min-h-screen -mt-[var(--header-height)] flex items-end md:items-center overflow-hidden bg-charcoal text-ivory">
          <div ref={heroBgRef} className="absolute inset-x-0 bottom-0 top-[var(--header-height)] will-change-transform">
            <LivePhotoVideo
              paused={paused}
              src={cms.heroImage}
              secondarySrc="/images/muga-gold-sador.jpg"
              alt="Assamese woman in golden Muga silk Mekhela Sador"
              className="w-full h-full"
              imgClassName="hero-portrait opacity-90"
              badgePosition="bottom-right"
              loading="eager"
            />
            {!reduced && !paused && (
              <div ref={heroPairRef} aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden">
                {heroPairs.map(photos => (
                  <div key={photos[0]} className="absolute inset-0 invisible flex">
                    {photos.map(photo => (
                      <div data-panel key={photo} className="w-1/2 h-full overflow-hidden">
                        <img src={`/images/${photo}.jpg`} alt="" decoding="async"
                          className="w-full h-full object-cover object-[50%_28%]" />
                      </div>
                    ))}
                    <span data-seam className="absolute inset-y-0 left-1/2 w-px bg-gradient-to-b from-transparent via-amber-100 to-transparent opacity-0 shadow-[0_0_18px_3px_#efc683]" />
                    {Array.from({ length: 14 }, (_, i) => (
                      <span data-spark key={i} style={{ top: (24 + Math.floor(i / 2) * 9) + '%' }}
                        className="absolute left-1/2 w-1 h-1 bg-amber-100 shadow-[0_0_8px_#ffce75] opacity-0" />
                    ))}
                  </div>
                ))}
              </div>
            )}
            <div className="hero-veil pointer-events-none absolute inset-0" />
          </div>

          {/* The woven hem stays separate from the photographic parallax. */}
          {animateSilk&&!reduced&&<Suspense fallback={null}>
            <HeroSilkThreads paused={paused} />
          </Suspense>}

          <div
            ref={heroContentRef}
            className="pointer-events-none relative z-20 hero-copy mx-auto w-full will-change-transform"
          >
            <div className="hero-story space-y-5 sm:space-y-6 [text-shadow:0_1px_5px_#1D0B12]">
              <div className="hero-stagger hero-origin flex items-center gap-3 text-[11px] uppercase tracking-[0.25em] text-gold">
                <JaapiMotif className="w-5 h-3.5" color="#C6A15B" />
                <span>Handwoven in Assam</span><span className="h-px w-16 bg-gold/70" />
              </div>

              <RevealText
                as="h1"
                className="hero-title font-display text-ivory font-medium"
              >
                {cms.heroHeading}
              </RevealText>

              <p className="hero-stagger font-editorial text-xl sm:text-2xl text-champagne leading-snug max-w-lg">
                {cms.heroSubtitle}
              </p>

              <div className="hero-actions pointer-events-auto hero-stagger [text-shadow:none] flex flex-wrap items-center gap-4 pt-2">
                <MagneticButton to="/collections/general" variant="gold">
                  <span>Explore Collection</span>
                  <ArrowRight className="w-4 h-4" />
                </MagneticButton>
                <MagneticButton to="/custom-design" variant="outline">
                  <Sparkles className="w-4 h-4" />
                  <span>Customise Your Sador</span>
                </MagneticButton>
              </div>
            </div>
          </div>
          {!reduced && <button type="button" onClick={() => setPaused(value=>!value)}
            aria-label={paused ? 'Play hero animation' : 'Pause hero animation'}
            className="hero-play absolute z-20 rounded-full border border-ivory/60 bg-black/50 backdrop-blur-sm p-3 text-ivory hover:bg-burgundy">
            {paused ? <Play size={16}/> : <Pause size={16}/>}
          </button>}
        </section>

        {/* MARQUEE BAND */}
        <Marquee
          dark
          items={[
            'Sualkuchi Golden Muga',
            'Kesa Pat Bridal Couture',
            'Majuli Ahimsa Eri Silk',
            'Ahom Kingkhap Brocades',
            'Bohag Bihu Kopou Phool',
            'Weaving Tradition. Wearing Elegance.',
          ]}
        />

        <nav aria-label="Explore xipini" className="bg-ivory text-burgundy border-b border-champagne">
          <div className="max-w-7xl mx-auto grid grid-cols-3 divide-x divide-champagne py-2 sm:px-6">
            {[
              ['/designers', 'Meet the makers', 'Designers'],
              ['/collections/general', 'Shop the looms', 'Shop'],
              ['/custom-design', 'Commission a piece', 'Customise'],
            ].map(([url, title, shortTitle]) => (
              <Link key={url} to={url} className="group flex items-center justify-center gap-1 sm:gap-2 min-h-11 font-display text-sm md:text-lg hover:text-gold-dark">
                <span className="hidden sm:inline">{title}</span>
                <span className="sm:hidden">{shortTitle}</span>
                <ArrowRight aria-hidden="true" className="w-3.5 h-3.5 text-gold-dark motion-safe:transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        </nav>
        <section className="pt-6 md:pt-8 pb-6 md:pb-9 bg-ivory silk-texture">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-2 mb-5 md:mb-6">
              <div>
                <p className="text-xs uppercase tracking-[0.26em] text-gold-dark font-semibold">
                  The xipini edit
                </p>
                <RevealText className="font-display text-3xl md:text-4xl text-burgundy mt-2">
                  Shop by Collection
                </RevealText>
              </div>
              <p className="font-editorial italic text-lg text-secondary max-w-md">
                Five distinct realms of Assamese craftsmanship—from luminous everyday Pat to numbered collector archives.
              </p>
            </ScrollReveal>

            <ScrollStaggerGrid
              stagger={0.09}
              className="flex lg:grid lg:grid-cols-5 gap-5 overflow-x-auto pb-4 lg:pb-0 snap-x"
            >
              {collections.map((col) => (
                <Link
                  key={col.id}
                  to={col.route}
                  data-gsap-item
                  className="look-panel group min-w-[260px] sm:min-w-[290px] lg:min-w-0 snap-start relative aspect-[3/4] overflow-hidden border border-champagne bg-burgundy-dark ornamental-frame"
                >
                  <LivePhotoVideo
                    src={col.image}
                    alt={col.title}
                    className="w-full h-full"
                    imgClassName="opacity-90 group-hover:opacity-80"
                    stopLinkOnFirstTap
                    badgePosition="top-left"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1D0B12] via-[#1D0B12]/75 to-transparent" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 text-ivory">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-gold mb-1">
                      {col.subtitle}
                    </p>
                    <h3 className="font-display text-xl text-ivory">{col.title}</h3>
                    <p className="text-xs text-champagne mt-1.5 line-clamp-2">
                      {col.description}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-gold font-medium">
                      Explore <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </Link>
              ))}
            </ScrollStaggerGrid>
          </div>
        </section>

        {/* SECTION 3: BEST SELLERS */}
        <section className="store-section bg-beige/55 border-y border-champagne/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollReveal className="text-center max-w-2xl mx-auto store-heading">
              <p className="text-xs uppercase tracking-[0.26em] text-gold-dark font-semibold">
                From our collection
              </p>
              <RevealText className="font-display text-3xl md:text-4xl text-burgundy mt-2">
                {highlighted.length ? 'Featured Weaves' : 'Latest Weaves'}
              </RevealText>
              <KolkaDivider />
            </ScrollReveal>

            <ScrollStaggerGrid stagger={0.07} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {bestSellers.map((prod) => (
                <div key={prod.id} data-gsap-item>
                  <ProductCard product={prod} />
                </div>
              ))}
            </ScrollStaggerGrid>

            <ScrollReveal delay={0.1} className="text-center mt-6">
              <MagneticButton to="/collections/general" variant="outlineDark">
                View Complete Archive
              </MagneticButton>
            </ScrollReveal>
          </div>
        </section>

        {/* SECTION 4: FEATURED DESIGNERS */}
        <section className="store-section bg-ivory">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 store-heading">
              <div>
                <p className="text-xs uppercase tracking-[0.26em] text-gold-dark font-semibold">
                  Independent Ateliers
                </p>
                <RevealText className="font-display text-3xl md:text-4xl text-burgundy mt-2">
                  Voices of Modern Assam
                </RevealText>
              </div>
              <Link
                to="/designers"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-burgundy hover:text-gold-dark font-medium"
              >
                <span>Meet All {approvedDesigners.length} Designers</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </ScrollReveal>

            <ScrollStaggerGrid stagger={0.09} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredDesigners.slice(0, 6).map((des) => (
                <div key={des.id} data-gsap-item>
                  <DesignerCard designer={des} />
                </div>
              ))}
            </ScrollStaggerGrid>
          </div>
        </section>

        {/* SECTION 5: ART OF ASSAMESE HANDLOOM + JOURNEY + 3D FABRIC */}
        <section className="store-section loom-gallery text-ivory overflow-hidden relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-6 lg:gap-x-10 items-center mb-7">
              <ScrollReveal direction="right" className="space-y-6">
                <p className="text-xs uppercase tracking-[0.26em] text-gold font-semibold">
                  Living Heritage
                </p>
                <RevealText className="font-display text-3xl md:text-5xl text-ivory leading-tight">
                  More Than a Fabric. A Living Heritage.
                </RevealText>
                <p className="font-editorial text-xl text-champagne leading-relaxed">
                  Across Assam—from Sualkuchi’s century-old throw-shuttle looms to Majuli’s botanical dye
                  courtyards—each Mekhela Sador is a poetic dialogue between cocoon, reed, and weaver.
                </p>
                <p className="text-sm text-champagne leading-relaxed">
                  Whether draped in luminous Golden Muga, breathable Ahimsa Eri, or crisp Mulberry Pat,
                  authentic motifs of Jaapi, Kolka, Xorai, and Kopou Phool carry generations of cultural grace.
                </p>

                {/* Count-up stats */}
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gold/25">
                  <div>
                    <p className="font-display text-3xl text-gold">
                      <CountUpNumber end={120} suffix="+" />
                    </p>
                    <p className="text-xs text-champagne mt-1">Master Weavers</p>
                  </div>
                  <div>
                    <p className="font-display text-3xl text-gold">
                      <CountUpNumber end={approvedDesigners.length} suffix="+" />
                    </p>
                    <p className="text-xs text-champagne mt-1">Assam Ateliers</p>
                  </div>
                  <div>
                    <p className="font-display text-3xl text-gold">
                      <CountUpNumber end={65} suffix=" Days" />
                    </p>
                    <p className="text-xs text-champagne mt-1">Avg. Bridal Loom Time</p>
                  </div>
                </div>
              </ScrollReveal>

              <ScrollReveal direction="left" className="space-y-4">
                <Suspense
                  fallback={
                    <div className="h-72 md:h-80 skeleton-shimmer border border-gold/30" />
                  }
                >
                  <FabricDrapingCanvas />
                </Suspense>
                <p className="text-lg text-champagne text-center italic font-editorial">
                  Choose a shade to see how the gold threads catch the light.
                </p>
              </ScrollReveal>
            </div>

            <JourneyCarousel steps={JOURNEY_STEPS} />
          </div>
        </section>

        {/* SECTION 6: COLLECTION REELS */}
        {specialProducts.length>0 && <section className="store-section bg-ivory">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <CollectionReels />

            <ScrollStaggerGrid stagger={0.07} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {specialProducts.map((prod) => (
                <div key={prod.id} data-gsap-item>
                  <ProductCard product={prod} />
                </div>
              ))}
            </ScrollStaggerGrid>
          </div>
        </section>}

        {/* SECTION 7: WEDDING FEATURE */}
        <section className="store-section bg-burgundy text-ivory relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-y-6 gap-x-10 items-center">
            <ScrollReveal direction="right" className="lg:col-span-6 space-y-6">
              <p className="text-xs uppercase tracking-[0.26em] text-gold font-semibold">
                xipini Bridal Couture
              </p>
              <RevealText className="font-display text-3xl md:text-5xl text-ivory leading-tight">
                {cms.weddingHeading}
              </RevealText>
              <p className="font-editorial text-xl text-champagne leading-relaxed">
                From Juron ivory-gold silks to Biya crimson Kesa Pat and Reception zari brocades—curated
                for Assamese brides and families seeking enduring splendour.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <MagneticButton to="/collections/wedding-special" variant="gold">
                  <span>Explore Wedding Collection</span>
                  <ArrowRight className="w-4 h-4" />
                </MagneticButton>
                <MagneticButton to="/collections/wedding-special#consultation" variant="outline">
                  <span>Book Bridal Consultation</span>
                </MagneticButton>
              </div>
            </ScrollReveal>
            <div className="lg:col-span-6">
              <BridalBook cover={cms.weddingImage} />
            </div>
          </div>
        </section>

        <BespokeAtelier />

        {/* SECTION 9: PREMIUM LOUNGE PREVIEW */}
        <section className="store-section bg-[#1A080E] text-ivory border-y border-gold/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 store-heading">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-gold font-semibold">
                  By Invitation & Collector Edition
                </p>
                <RevealText className="font-display text-3xl md:text-5xl text-ivory mt-2">
                  The xipini Premium Lounge
                </RevealText>
              </div>
              <MagneticButton to="/collections/premium-lounge" variant="outline">
                <span>Enter the Lounge</span>
                <ArrowRight className="w-4 h-4" />
              </MagneticButton>
            </ScrollReveal>

            <ScrollStaggerGrid stagger={0.1} className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {loungeProducts.map((prod) => (
                <div key={prod.id} data-gsap-item>
                  <ProductCard product={prod} dark />
                </div>
              ))}
            </ScrollStaggerGrid>
          </div>
        </section>

        {/* SECTION 10: TESTIMONIALS */}
        {approvedReviews.length>0&&<>
        <section className="store-section bg-beige/60">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollReveal className="text-center store-heading">
              <p className="text-xs uppercase tracking-[0.26em] text-gold-dark font-semibold">
                Patron Stories
              </p>
              <RevealText className="font-display text-3xl md:text-4xl text-burgundy mt-2">
                Worn Across Generations
              </RevealText>
              <KolkaDivider />
            </ScrollReveal>

            <Swiper
              modules={[Autoplay, Pagination]}
              autoplay={{ delay: 5000, disableOnInteraction: false }}
              pagination={{ clickable: true }}
              spaceBetween={24}
              breakpoints={{
                640: { slidesPerView: 1 },
                768: { slidesPerView: 2 },
              }}
              className="pb-12"
            >
              {approvedReviews.map((rev) => (
                <SwiperSlide key={rev.id}>
                  <div className="bg-white border border-champagne p-7 h-full flex flex-col justify-between space-y-5">
                    <div className="flex items-center gap-1 text-gold-dark">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-gold" />
                      ))}
                    </div>
                    <p className="font-editorial italic text-xl text-charcoal leading-relaxed">
                      "{rev.comment}"
                    </p>
                    <div className="flex items-center gap-3.5 pt-4 border-t border-champagne/60">
                      <span className="rounded-full bg-beige text-burgundy p-3">{rev.customerName.slice(0,1)}</span>
                      <div>
                        <p className="font-display text-base text-burgundy">{rev.customerName}</p>
                        <p className="text-xs text-muted">
                          {rev.city} • {rev.productName}
                        </p>
                      </div>
                    </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </section>

        </>}
        {/* SECTION 11: SOCIAL / INSTAGRAM GALLERY */}
        <section className="store-section bg-ivory">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollReveal className="text-center store-heading">
              <p className="text-xs uppercase tracking-[0.26em] text-gold-dark font-semibold">
                #WovenInAssam
              </p>
              <RevealText className="font-display text-3xl md:text-4xl text-burgundy mt-2">
                Seen in xipini
              </RevealText>
            </ScrollReveal>

            <ScrollStaggerGrid stagger={0.07} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {SOCIAL_GALLERY.map((item, i) => (
                <Link
                  key={i}
                  to="/designers"
                  data-gsap-item
                  className="group relative aspect-[3/4] overflow-hidden border border-champagne"
                >
                  <LivePhotoVideo
                    src={item.img}
                    alt={item.caption}
                    className="w-full h-full"
                    stopLinkOnFirstTap
                    badgePosition="top-left"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-burgundy/75 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center p-3 text-center text-ivory">
                    <Instagram className="w-5 h-5 text-gold mb-2" />
                    <p className="text-xs font-medium">{item.caption}</p>
                    <p className="text-[10px] text-champagne mt-1">{item.tag}</p>
                  </div>
                </Link>
              ))}
            </ScrollStaggerGrid>
          </div>
        </section>

        {/* SECTION 12: NEWSLETTER */}
        <section className="store-section bg-beige border-t border-champagne">
          <ScrollReveal className="max-w-3xl mx-auto px-4 text-center space-y-5">
            <JaapiMotif className="w-10 h-7 text-gold mx-auto" color="#C6A15B" />
            <RevealText className="font-display text-3xl md:text-4xl text-burgundy">
              {cms.newsletterHeading}
            </RevealText>
            <p className="font-editorial text-xl text-charcoal">
              Receive private invitations to seasonal Bihu edits, bridal trunk previews, and master weaver stories.
            </p>

            {subscribed ? (
              <div className="inline-flex items-center gap-2 bg-white border border-gold px-6 py-3 text-sm text-burgundy">
                <CheckCircle2 className="w-5 h-5 text-emerald-800" />
                <span>You are woven into the xipini Patron Circle.</span>
              </div>
            ) : (
              <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto pt-2">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="flex-1 bg-white border border-champagne px-4 py-3 text-sm focus:outline-none focus:border-burgundy"
                />
                <button
                  type="submit"
                  className="px-7 py-3 bg-burgundy text-ivory text-xs uppercase tracking-[0.2em] hover:bg-gold hover:text-charcoal transition-colors"
                >
                  Subscribe
                </button>
              </form>
            )}
          </ScrollReveal>
        </section>
      </div>
    </PageTransition>
  );
}
