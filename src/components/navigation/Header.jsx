import { useDialog } from '../../hooks/useDialog';
import { AccountChoices } from './AccountChoices';
import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  ChevronDown,
  Sparkles,
  LogOut,
  LayoutDashboard,
  ArrowRight,
  MapPin,
  Crown,
} from 'lucide-react';
import { XipiniLogo, JaapiMotif } from '../common/AssameseMotifs';
import { useStore } from '../../context/StoreContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { useUI } from '../../context/UIContext';

const MEGA_MENUS = {
  general: {
    title: 'General Collection',
    tagline: 'Timeless Assamese weaves for everyday poise and ceremonial grace.',
    route: '/collections/general',
    feature: {
      badge: 'Signature Archive',
      heading: 'Sualkuchi Golden Muga & Pat',
      desc: 'Assamese handloom drapes woven with temple and Phool motifs.',
      image: '/images/pat-ivory-crimson.jpg',
      cta: 'Explore General Collection',
    },
    columns: [
      {
        title: 'By Fabric',
        links: [
          { label: 'Pure Golden Muga', sub: 'Upper Assam GI silk', to: '/collections/general?fabric=Muga+Silk', swatch: '#E8C56B' },
          { label: 'Mulberry Pat Silk', sub: 'Lustrous Kesa & Nuni Pat', to: '/collections/general?fabric=Pat+Silk', swatch: '#FFF9F0' },
          { label: 'Organic Ahimsa Eri', sub: 'Hand-spun Majuli peace silk', to: '/collections/general?fabric=Eri+Silk', swatch: '#D8C7AE' },
          { label: 'Barpeta Handloom Cotton', sub: 'Featherlight daily drape', to: '/collections/general?fabric=Cotton', swatch: '#F3EBDD' },
        ],
      },
      {
        title: 'By Colour',
        links: [
          { label: 'Warm Ivory & Cream', sub: 'Classic ceremonial ivory', to: '/collections/general?colour=Ivory', swatch: '#FFF9F0' },
          { label: 'Natural Muga Gold', sub: 'Unbleached golden sheen', to: '/collections/general?colour=Golden', swatch: '#C6A15B' },
          { label: 'Deep Maroon & Crimson', sub: 'Rich vermilion & burgundy', to: '/collections/general?colour=Maroon', swatch: '#651D32' },
          { label: 'Emerald & Monsoon Indigo', sub: 'Botanical jewel tones', to: '/collections/general?colour=Royal+Blue', swatch: '#1B3358' },
        ],
      },
      {
        title: 'By Occasion',
        links: [
          { label: 'Classic Everyday', sub: 'Effortless office & daytime wear', to: '/collections/general?occasion=Everyday' },
          { label: 'Ceremonial Gatherings', sub: 'Graceful cultural occasions', to: '/collections/general?occasion=Ceremonial' },
          { label: 'New Arrivals', sub: 'Fresh off the Assam looms', to: '/collections/general?tag=new', badge: 'New' },
          { label: 'Best Sellers', sub: 'Most cherished patron picks', to: '/collections/general?tag=bestseller', badge: 'Top' },
        ],
      },
    ],
  },
  special: {
    title: 'Xualkuchi Collection',
    tagline: 'Celebratory Rongali Bihu, Puja, and seasonal artisan edits.',
    route: '/collections/special',
    feature: {
      badge: 'Seasonal Spotlight',
      heading: 'Bohag Bihu & Kopou Phool',
      desc: 'Cream Muga and vivid crimson Gamusa borders woven for festivities.',
      image: '/images/bihu-festive-sador.jpg',
      cta: 'Shop Festive Edit',
    },
    columns: [
      {
        title: 'Festive & Seasonal',
        links: [
          { label: 'Bihu Special', sub: 'Rongali & Bohag Bihu looks', to: '/collections/special?tab=Bihu+Special', badge: 'Hot' },
          { label: 'Festive & Puja Wear', sub: 'Ashtami crimson temple borders', to: '/collections/special?tab=Festive+%26+Puja+Wear' },
          { label: 'Seasonal Edit', sub: 'Monsoon & Xarat moonlight silks', to: '/collections/special?tab=Seasonal+Edit' },
          { label: 'Gift Collection', sub: 'Gamusa-wrapped heirloom boxes', to: '/collections/special?tab=Gift+Collection' },
        ],
      },
      {
        title: 'Curated Craft & Bespoke',
        links: [
          { label: 'Contemporary Fusion', sub: 'Minimalist geometric Assamese drapes', to: '/collections/special?tab=Contemporary+Fusion' },
          { label: 'Eri & Muga Specials', sub: 'Thermal comfort & natural sheen', to: '/collections/special?tab=Eri+%26+Muga+Specials' },
          { label: 'Custom Design', sub: 'Interactive 3D 7-step bespoke studio', to: '/custom-design', highlight: true },
        ],
      },
    ],
  },
  wedding: {
    title: 'Wedding Special',
    tagline: 'Regal Assamese bridal trousseaus for Joran, Biya, and Reception.',
    route: '/collections/wedding-special',
    feature: {
      badge: 'Bridal Couture',
      heading: 'Ahom Kingkhap & Kesa Pat',
      desc: 'Heirloom bridal sets with tested zari and personalised consultations.',
      image: '/images/bridal-mekhela.jpg',
      cta: 'Explore Bridal Couture',
    },
    columns: [
      {
        title: 'Ceremonial Bridal',
        links: [
          { label: 'Bridal Mekhela Sador', sub: 'Biya golden Muga & crimson Pat', to: '/collections/wedding-special?cat=Bridal+Mekhela+Sador', badge: 'Bridal' },
          { label: 'Engagement & Joran', sub: 'Luminous pastel & ivory-gold weaves', to: '/collections/wedding-special?cat=Engagement' },
          { label: 'Reception Couture', sub: 'Heavy zari Kolka & floral brocade', to: '/collections/wedding-special?cat=Reception' },
          { label: 'Custom Bridal Designs', sub: 'Bespoke motifs & monogrammed pallu', to: '/collections/wedding-special?cat=Custom+Bridal+Designs' },
        ],
      },
      {
        title: 'Wedding Trousseau',
        links: [
          { label: 'Wedding Guest Edit', sub: 'Champagne & jewel-toned Pat silk', to: '/collections/wedding-special?cat=Wedding+Guest' },
          { label: 'Bridesmaid Collection', sub: 'Coordinated emerald & rose sets', to: '/collections/wedding-special?cat=Bridesmaid' },
          { label: 'Family Wedding Silk', sub: 'Dignified pearl-ivory & Muga edits', to: '/collections/wedding-special?cat=Family+Wedding' },
          { label: 'Book Bridal Consultation', sub: '1-on-1 styling with senior ateliers', to: '/collections/wedding-special#consultation', highlight: true },
        ],
      },
    ],
  },
  lounge: {
    title: 'Premium Lounge',
    tagline: 'Numbered, museum-grade archival editions in rare Ahom motifs.',
    route: '/collections/premium-lounge',
    darkPanel: true,
    feature: {
      badge: 'By Invitation',
      heading: 'Collector Kingkhap Editions',
      desc: 'Signed limited-edition weaves delivered in Assam teakwood chests.',
      image: '/images/lounge-emerald-muga.jpg',
      cta: 'Enter Premium Lounge',
    },
    columns: [
      {
        title: 'Collector Archives',
        links: [
          { label: 'Exclusive Muga Silk', sub: 'Single-origin upper Assam golden silk', to: '/collections/premium-lounge?cat=Exclusive+Muga+Silk', badge: 'Rare' },
          { label: 'Heritage Collection', sub: 'Reconstructed Ahom museum motifs', to: '/collections/premium-lounge?cat=Heritage+Collection' },
          { label: 'Designer Mekhela Sador', sub: 'Signed master-weaver editions', to: '/collections/premium-lounge?cat=Designer+Mekhela+Sador' },
          { label: 'Limited Edition', sub: 'Strictly numbered seasonal pieces', to: '/collections/premium-lounge?cat=Limited+Edition' },
          { label: 'Handcrafted Luxury', sub: 'Pure tested zari & heirloom finish', to: '/collections/premium-lounge?cat=Handcrafted+Luxury' },
        ],
      },
    ],
  },
};

export function Header() {
  const { cms, approvedDesigners } = useStore();
  const { totalCount, bagPulseKey } = useCart();
  const { wishlistIds } = useWishlist();
  const { user, logout } = useAuth();
  const { openCart, openSearch, isMobileMenuOpen, setIsMobileMenuOpen } = useUI();

  const location = useLocation();
  const navigate = useNavigate();
  const currentFullUrl = `${location.pathname}${location.search}${location.hash}`;

  const [annIdx, setAnnIdx] = useState(0);
  const [hidden, setHidden] = useState(false);
  const [activeMega, setActiveMega] = useState(null);
  const accountRef = React.useRef(null);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const mobilePanel=useDialog(isMobileMenuOpen,()=>setIsMobileMenuOpen(false));
  React.useEffect(()=>{
    const desktop=window.matchMedia('(min-width: 1024px)');
    const close=()=>{if(desktop.matches)setIsMobileMenuOpen(false);};
    desktop.addEventListener('change',close);
    return ()=>desktop.removeEventListener('change',close);
  },[setIsMobileMenuOpen]);
  const [mobileExpanded, setMobileExpanded] = useState(null);
  const hoverTimer = React.useRef(null);
  const cancelHover = () => clearTimeout(hoverTimer.current);
  useEffect(() => () => clearTimeout(hoverTimer.current), []);

  useEffect(() => {
    if (!accountMenuOpen) return;
    const closeOutside = event => {
      if (!accountRef.current?.contains(event.target)) setAccountMenuOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [accountMenuOpen]);

  // Rotating announcement bar
  useEffect(() => {
    const msgs = cms.announcementMessages || [];
    if (msgs.length <= 1) return;
    const id = setInterval(() => {
      setAnnIdx((i) => (i + 1) % msgs.length);
    }, 4200);
    return () => clearInterval(id);
  }, [cms.announcementMessages]);

  // Sticky hide on scroll down, show on scroll up
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y > 160 && y > lastY + 8) {
        setHidden(true);
        setActiveMega(null);
      } else if (y < lastY - 6 || y < 120) {
        setHidden(false);
      }
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setActiveMega(null);
    setAccountMenuOpen(false);
    setIsMobileMenuOpen(false);
  }, [location.pathname, location.search, setIsMobileMenuOpen]);

  const navItems = [
    { key: 'home', label: 'Home', to: '/' },
    { key: 'general', label: 'General Collection', to: '/collections/general', hasMega: true },
    { key: 'special', label: 'Xualkuchi Collection', to: '/collections/special', hasMega: true },
    { key: 'wedding', label: 'Wedding Special', to: '/collections/wedding-special', hasMega: true },
    { key: 'lounge', label: 'Premium Lounge', to: '/collections/premium-lounge', hasMega: true },
    { key: 'designers', label: 'Designers', to: '/designers', hasMega: true },
    { key: 'custom-design', label: 'Custom Design', to: '/custom-design' },
  ];


  const dashboardRoute =
    user?.role === 'admin'
      ? '/admin/dashboard'
      : user?.role === 'designer'
      ? '/designer/dashboard'
      : '/account/dashboard';

  const currentMegaData = activeMega && activeMega !== 'designers' ? MEGA_MENUS[activeMega] : null;
  const isLoungeMega = Boolean(currentMegaData?.darkPanel);

  return (
    <>
      {/* Backdrop Dimmer to spotlight open submenu */}
      <AnimatePresence>
        {activeMega && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setActiveMega(null)}
            className="hidden lg:block fixed inset-0 z-30 bg-charcoal/50 backdrop-blur-[2px]"
          />
        )}
      </AnimatePresence>

      <header
        onMouseLeave={() => setActiveMega(null)}
        onKeyDown={e => {
          if (e.key === 'Escape') {
            cancelHover();
            if (activeMega) document.getElementById(`toggle-${activeMega}`)?.focus();
            if (accountMenuOpen) accountRef.current?.querySelector('button')?.focus();
            setActiveMega(null);
            setAccountMenuOpen(false);
          }
        }}
        onBlur={e => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            setActiveMega(null);
            setAccountMenuOpen(false);
          }
        }}
        className={`fixed top-0 left-0 right-0 z-40 transition-transform duration-300 ${
          hidden && !accountMenuOpen ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        {/* Rotating Announcement Bar + Quick Designer Portal Link */}
        <div className="xipini-notice px-4 sm:px-8 flex items-center justify-between gap-3">
          <span className="hidden sm:inline-block w-32" />
          <div className="flex items-center justify-center gap-3 flex-1">
            <JaapiMotif className="w-4 h-3 text-gold hidden sm:block opacity-80" color="#C6A15B" />
            <AnimatePresence mode="wait">
              <motion.p
                key={annIdx}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.35 }}
                className="text-[10px] sm:text-[11px] tracking-[0.07em] text-ivory text-center leading-tight"
              >
                {cms.announcementMessages[annIdx]}
              </motion.p>
            </AnimatePresence>
            <JaapiMotif className="w-4 h-3 text-gold hidden sm:block opacity-80" color="#C6A15B" />
          </div>
          <Link
            to="/designer-portal"
            className="hidden sm:inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.1em] whitespace-nowrap text-champagne hover:text-ivory justify-end w-32 shrink-0 transition-colors"
          >
            <span>Designer Portal</span><ArrowRight size={12} aria-hidden="true" />
          </Link>
        </div>

        <div className="xipini-masthead" onMouseEnter={() => setActiveMega(null)}>
          <div className="xipini-utilities">
            <div className="flex items-center gap-1 sm:gap-4">
              <button type="button" onClick={() => setIsMobileMenuOpen(true)}
                aria-expanded={isMobileMenuOpen} aria-label="Open navigation menu" className="lg:hidden p-2">
                <Menu size={22} />
              </button>
              <button type="button" onClick={openSearch} aria-label="Search xipini"
                className="xipini-search flex items-center gap-2 p-2">
                <Search size={19} />
                <span className="hidden lg:inline">Search</span>
              </button>
            </div>
            <div className="flex items-center justify-self-end gap-1 sm:gap-3">
              <Link
                to="/account/dashboard?tab=wishlist"
                aria-label="Wishlist"
                className="relative p-2 hover:text-gold-dark transition-colors hidden sm:inline-flex"
              >
                <Heart className="w-5 h-5" />
                {wishlistIds.length > 0 && (
                  <span className="absolute top-1 right-0.5 w-4 h-4 rounded-full bg-gold text-charcoal text-[10px] font-semibold flex items-center justify-center">
                    {wishlistIds.length}
                  </span>
                )}
              </Link>

              <motion.button
                key={bagPulseKey}
                initial={bagPulseKey > 0 ? { scale: 1.28 } : false}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                type="button"
                onClick={openCart}
                aria-label="Shopping Bag"
                className="relative p-2 hover:text-gold-dark transition-colors"
              >
                <ShoppingBag className="w-5 h-5" />
                {totalCount > 0 && (
                  <span className="absolute top-1 right-0.5 w-4 h-4 rounded-full bg-burgundy text-ivory border border-gold text-[10px] font-semibold flex items-center justify-center">
                    {totalCount}
                  </span>
                )}
              </motion.button>

              {/* Account Dropdown */}
              <div ref={accountRef} className="relative" onBlur={e => {
                if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setAccountMenuOpen(false);
              }}>
                <button
                  type="button"
                  onClick={() => { setActiveMega(null); setAccountMenuOpen((o) => !o); }}
                  aria-label="Account" aria-expanded={accountMenuOpen}
                  className="inline-flex items-center gap-1.5 p-2 hover:text-gold-dark transition-colors"
                >
                  <User className="w-5 h-5" />
                  {!user && <span className="hidden lg:inline text-xs font-medium">Account</span>}
                  {user && (
                    <span className="hidden lg:inline text-xs font-medium max-w-[90px] truncate">
                      {user.name.split(' ')[0]}
                    </span>
                  )}
                </button>

                <AnimatePresence>
                  {accountMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      className={`absolute right-0 top-full mt-1 w-[21rem] max-w-[92vw] max-h-[calc(100dvh-9rem)] overflow-y-auto overscroll-contain bg-ivory text-charcoal border border-champagne border-t-2 border-t-gold shadow-2xl z-50 ${user ? 'p-2' : ''}`}
                      data-lenis-prevent
                    >
                      {user ? (
                        <>
                          <div className="px-3 py-2 border-b border-champagne/60">
                            <p className="text-xs font-semibold text-burgundy truncate">{user.name}</p>
                            <p className="text-[11px] uppercase tracking-wider text-muted">
                              {user.role} account
                            </p>
                          </div>
                          <Link
                            to={dashboardRoute}
                            className="flex items-center gap-2 px-3 py-2 text-xs hover:bg-beige transition-colors mt-1"
                          >
                            <LayoutDashboard className="w-4 h-4 text-burgundy" />
                            <span>My Dashboard</span>
                          </Link>
                          <button
                            type="button"
                            onClick={async () => {
                              if (!await logout()) return;
                              setAccountMenuOpen(false);
                              navigate('/');
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-rose-700 hover:bg-rose-50 transition-colors"
                          >
                            <LogOut className="w-4 h-4" />
                            <span>Sign Out</span>
                          </button>
                        </>
                      ) : (
                        <AccountChoices onChoose={() => setAccountMenuOpen(false)} />
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        <nav aria-label="Main navigation" className="xipini-nav hidden lg:flex">
          <Link
            to="/"
            aria-label="xipini Home"
            className="flex shrink-0 items-center"
            onMouseEnter={() => setActiveMega(null)}
            onFocus={() => setActiveMega(null)}
          >
            <XipiniLogo size="sm" dark />
          </Link>
          {navItems.map(item => {
            const current = item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to);
            const open = activeMega === item.key;
            return (
              <div key={item.key} className="xipini-nav-item"
                data-highlight={activeMega ? open : current}
                onPointerEnter={event => {
                  if (event.pointerType !== 'mouse') return;
                  cancelHover();
                  hoverTimer.current = setTimeout(() => {
                    setAccountMenuOpen(false);
                    setActiveMega(item.hasMega ? item.key : null);
                  }, 160);
                }}
                onPointerLeave={cancelHover}
                onPointerDown={cancelHover}
                onKeyDown={event => {
                  if (!item.hasMega || event.key !== 'ArrowDown') return;
                  event.preventDefault();
                  cancelHover();
                  setActiveMega(item.key);
                  requestAnimationFrame(() => document.querySelector(`#submenu-${item.key} a`)?.focus());
                }}>
                <Link to={item.to} aria-current={current ? 'page' : undefined}
                  onFocus={() => { if (!open) setActiveMega(null); }}>
                  {item.label}
                </Link>
                {item.hasMega && (
                  <button type="button" aria-label={'Toggle ' + item.label + ' submenu'}
                    id={`toggle-${item.key}`}
                    aria-controls={open ? `submenu-${item.key}` : undefined}
                    aria-expanded={open}
                    onClick={() => {
                      cancelHover();
                      setActiveMega(open ? null : item.key);
                    }}>
                    <ChevronDown size={14} aria-hidden="true" />
                  </button>
                )}
              </div>
            );
          })}
        </nav>

        {/* Collection and designer submenus */}
        <AnimatePresence>
          {activeMega && (
            <motion.div
              key={activeMega}
              id={`submenu-${activeMega}`}
              aria-labelledby={`toggle-${activeMega}`}
              role="region"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className={`woven-menu hidden lg:block border-b border-gold relative max-h-[calc(100dvh-var(--header-height))] overflow-y-auto ${
                isLoungeMega
                  ? 'woven-menu-dark text-ivory'
                  : 'text-charcoal'
              }`}
            >
              <div className="woven-hem" aria-hidden="true" />
              <div className="max-w-7xl mx-auto px-8 py-7">
                {activeMega === 'designers' ? (
                  <div>
                    <div className="flex items-center justify-between pb-4 mb-5 border-b border-champagne">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.24em] text-gold-dark font-semibold">
                          Verified Assamese Ateliers
                        </p>
                        <h3 className="font-display text-2xl text-burgundy mt-0.5">
                          Voices of Modern Assam
                        </h3>
                      </div>
                      <div className="flex items-center gap-3">
                        <Link
                          to="/designer-portal"
                          className="px-4 py-2 border border-burgundy/40 text-burgundy text-xs uppercase tracking-widest hover:bg-beige transition-colors font-medium"
                        >
                          Designer Portal
                        </Link>
                        <Link
                          to="/designer/register"
                          className="px-4 py-2 border border-gold text-burgundy text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors font-medium"
                        >
                          Sell with xipini
                        </Link>
                        <Link
                          to="/designers"
                          className="inline-flex items-center gap-1.5 px-4 py-2 bg-burgundy text-ivory text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors"
                        >
                          <span>View All {approvedDesigners.length} Designers</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>

                    <div className="grid grid-cols-5 gap-4">
                      {approvedDesigners.slice(0, 5).map((des) => {
                        const isDesActive = location.pathname === `/designers/${des.slug}`;
                        return (
                          <Link
                            key={des.id}
                            to={`/designers/${des.slug}`}
                            className={`group border p-2.5 transition-all duration-300 ${
                              isDesActive
                                ? 'border-burgundy bg-beige ring-1 ring-gold shadow-md'
                                : 'border-champagne bg-white hover:border-gold hover:shadow-luxury hover:-translate-y-0.5'
                            }`}
                          >
                            <div className="aspect-[4/3] overflow-hidden bg-beige mb-2.5 relative">
                              <img
                                src={des.avatar}
                                alt={des.labelName}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                              <span className="absolute bottom-1.5 left-1.5 bg-charcoal/80 text-ivory text-[10px] px-2 py-0.5 inline-flex items-center gap-1">
                                <MapPin className="w-2.5 h-2.5 text-gold" /> {des.city}
                              </span>
                            </div>
                            <p className="font-display text-sm text-burgundy group-hover:text-gold-dark truncate">
                              {des.labelName}
                            </p>
                            <p className="text-[11px] text-muted truncate mt-0.5">
                              {des.specialisation}
                            </p>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ) : currentMegaData ? (
                  <div>
                    {/* Submenu Top Spotlight Strip */}
                    <div
                      className={`flex items-center justify-between pb-4 mb-6 border-b ${
                        isLoungeMega ? 'border-gold/25' : 'border-champagne'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 flex items-center justify-center border ${
                            isLoungeMega
                              ? 'border-gold/50 bg-burgundy text-gold'
                              : 'border-gold bg-beige text-burgundy'
                          }`}
                        >
                          {isLoungeMega ? (
                            <Crown className="w-4 h-4" />
                          ) : (
                            <JaapiMotif className="w-5 h-3.5" color="currentColor" />
                          )}
                        </div>
                        <div>
                          <h3
                            className={`font-display text-xl ${
                              isLoungeMega ? 'text-ivory' : 'text-burgundy'
                            }`}
                          >
                            {currentMegaData.title}
                          </h3>
                          <p
                            className={`text-xs ${
                              isLoungeMega ? 'text-champagne' : 'text-muted'
                            }`}
                          >
                            {currentMegaData.tagline}
                          </p>
                        </div>
                      </div>
                      <Link
                        to={currentMegaData.route}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs uppercase tracking-widest font-medium border transition-colors ${
                          isLoungeMega
                            ? 'border-gold text-gold hover:bg-gold hover:text-charcoal'
                            : 'border-burgundy text-burgundy hover:bg-burgundy hover:text-ivory'
                        }`}
                      >
                        <span>View Complete Collection</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>

                    {/* Columns + Editorial Feature Card */}
                    <div className="grid grid-cols-12 gap-6 items-start">
                      <div
                        className={`col-span-8 grid gap-6 ${
                          currentMegaData.columns.length === 1
                            ? 'grid-cols-2'
                            : currentMegaData.columns.length === 2
                            ? 'grid-cols-2'
                            : 'grid-cols-3'
                        }`}
                      >
                        {currentMegaData.columns.map((col) => (
                          <div key={col.title} className="space-y-3">
                            <p
                              className={`text-[11px] uppercase tracking-[0.22em] font-semibold pb-1.5 border-b ${
                                isLoungeMega
                                  ? 'text-gold border-gold/25'
                                  : 'text-gold-dark border-champagne/80'
                              }`}
                            >
                              {col.title}
                            </p>
                            <ul className="space-y-1.5">
                              {col.links.map((lk) => {
                                const isLinkActive = currentFullUrl === lk.to;
                                return (
                                  <li key={lk.label}>
                                    <Link
                                      to={lk.to}
                                      className={`group flex items-center justify-between gap-2.5 px-3 py-2.5 border transition-all duration-200 ${
                                        isLinkActive
                                          ? isLoungeMega
                                            ? 'bg-gold text-charcoal border-gold shadow-sm'
                                            : 'bg-burgundy text-ivory border-burgundy shadow-sm'
                                          : lk.highlight
                                          ? 'bg-gradient-to-r from-beige to-gold/25 border-gold/70 text-burgundy hover:from-burgundy hover:to-burgundy hover:text-ivory'
                                          : isLoungeMega
                                          ? 'border-transparent hover:border-gold/45 hover:bg-ivory/10 text-ivory'
                                          : 'border-transparent hover:border-gold/60 hover:bg-white hover:shadow-sm text-charcoal'
                                      }`}
                                    >
                                      <div className="flex items-center gap-2.5 min-w-0">
                                        {lk.swatch ? (
                                          <span
                                            className="w-3.5 h-3.5 rounded-full border border-charcoal/25 shrink-0"
                                            style={{ backgroundColor: lk.swatch }}
                                          />
                                        ) : lk.highlight ? (
                                          <Sparkles
                                            className={`w-3.5 h-3.5 shrink-0 ${
                                              isLinkActive ? (isLoungeMega ? 'text-charcoal' : 'text-gold') : 'text-inherit'
                                            }`}
                                          />
                                        ) : (
                                          <span
                                            className={`w-1.5 h-1.5 rotate-45 shrink-0 transition-transform group-hover:scale-125 ${
                                              isLinkActive
                                                ? 'bg-gold'
                                                : isLoungeMega
                                                ? 'bg-gold/70'
                                                : 'bg-burgundy/50 group-hover:bg-gold'
                                            }`}
                                          />
                                        )}

                                        <div className="min-w-0">
                                          <div className="flex items-center gap-1.5">
                                            <span className="text-xs font-medium truncate">
                                              {lk.label}
                                            </span>
                                            {lk.badge && (
                                              <span
                                                className={`px-1.5 py-0.2 text-[9px] uppercase tracking-wider font-semibold ${
                                                  isLinkActive
                                                    ? 'bg-gold text-charcoal'
                                                    : 'bg-champagne text-burgundy'
                                                }`}
                                              >
                                                {lk.badge}
                                              </span>
                                            )}
                                          </div>
                                          {lk.sub && (
                                            <p
                                              className={`text-[11px] truncate ${
                                                isLinkActive
                                                  ? isLoungeMega
                                                    ? 'text-charcoal'
                                                    : 'text-champagne'
                                                  : isLoungeMega
                                                  ? 'text-champagne'
                                                  : 'text-muted group-hover:text-inherit'
                                              }`}
                                            >
                                              {lk.sub}
                                            </p>
                                          )}
                                        </div>
                                      </div>

                                      <ArrowRight
                                        className={`w-3.5 h-3.5 shrink-0 transition-all ${
                                          isLinkActive
                                            ? 'opacity-100 translate-x-0 text-gold'
                                            : 'opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 text-gold'
                                        }`}
                                      />
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        ))}
                      </div>

                      {/* Right Editorial Feature Card */}
                      <Link
                        to={currentMegaData.route}
                        className="col-span-4 group relative overflow-hidden border border-gold/50 aspect-[16/11] bg-burgundy-dark block shadow-luxury"
                      >
                        <img
                          src={currentMegaData.feature.image}
                          alt={currentMegaData.feature.heading}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#1A080E] via-[#1A080E]/75 to-transparent p-5 flex flex-col justify-end text-ivory">
                          <span className="text-[10px] uppercase tracking-[0.24em] text-gold font-semibold">
                            {currentMegaData.feature.badge}
                          </span>
                          <h4 className="font-display text-xl text-ivory mt-1">
                            {currentMegaData.feature.heading}
                          </h4>
                          <p className="text-xs text-champagne mt-1 line-clamp-2">
                            {currentMegaData.feature.desc}
                          </p>
                          <span className="mt-3 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-gold font-medium">
                            <span>{currentMegaData.feature.cta}</span>
                            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                          </span>
                        </div>
                      </Link>
                    </div>
                  </div>
                ) : null}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Full-screen Navigation Drawer with Expandable Submenus */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div ref={mobilePanel} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Store navigation" data-lenis-prevent
            initial={{ opacity: 0, x: '-100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '-100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 32 }}
            className="fixed inset-0 z-50 bg-ivory text-charcoal lg:hidden flex flex-col overflow-y-auto"
          >
            <div className="xipini-masthead sticky top-0 z-10 bg-ivory flex items-center justify-between px-5 py-4 border-b border-champagne">
              <XipiniLogo />
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Close menu"
              >
                <X className="w-6 h-6 text-burgundy" />
              </button>
            </div>
            <div className="p-5 flex-1" onClick={event => {
              if (event.target.closest('a')) setIsMobileMenuOpen(false);
            }}>
              {navItems.map((item) => {
                const isActive =
                  item.to === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(item.to);
                const mega = item.key !== 'designers' ? MEGA_MENUS[item.key] : null;
                const expanded = mobileExpanded === item.key;

                return (
                  <div key={item.key} className="border-b border-champagne">
                    {item.hasMega ? (
                      <button
                        type="button"
                        onClick={() => setMobileExpanded(expanded ? null : item.key)}
                        aria-expanded={expanded}
                        aria-controls={expanded ? `mobile-${item.key}` : undefined}
                        className={`flex w-full items-center justify-between gap-3 py-3 text-left font-display text-xl ${expanded || isActive ? 'text-burgundy font-semibold' : 'text-charcoal'}`}
                      >
                        {item.label}
                        <span className={`rounded-full p-2 ${expanded ? 'bg-burgundy text-ivory' : 'bg-champagne/40 text-burgundy'}`}>
                          <ChevronDown aria-hidden="true" className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                        </span>
                      </button>
                    ) : (
                      <Link
                        to={item.to}
                        aria-current={isActive ? 'page' : undefined}
                        className={`block py-4 font-display text-xl ${
                          isActive ? 'text-burgundy font-semibold' : 'text-charcoal'
                        }`}
                      >
                        {item.label}
                      </Link>
                    )}

                    {expanded && (
                      <div id={`mobile-${item.key}`} className="woven-menu mb-3 p-3 border-l-2 border-gold space-y-3">
                        <Link to={item.to} className="flex min-h-11 items-center justify-between px-3 bg-burgundy text-ivory text-sm font-medium rounded-md">
                          {mega ? 'View full collection' : 'View all designers'}
                          <ArrowRight size={16} aria-hidden="true" />
                        </Link>
                        {mega ? mega.columns.map((col) => (
                          <div key={col.title} className="space-y-1.5">
                            <p className="text-[10px] uppercase tracking-widest text-gold-dark font-semibold">
                              {col.title}
                            </p>
                            {col.links.map((lk) => {
                              const activeSub = currentFullUrl === lk.to;
                              return (
                                <Link
                                  key={lk.label}
                                  to={lk.to}
                                  aria-current={activeSub ? 'page' : undefined}
                                  className={`flex items-center min-h-11 px-3 py-2 text-sm border rounded-md ${
                                    activeSub
                                      ? 'bg-burgundy text-ivory border-burgundy font-medium'
                                      : 'bg-white/60 border-champagne/70 text-charcoal'
                                  }`}
                                >
                                  {lk.label}
                                </Link>
                              );
                            })}
                          </div>
                        )) : approvedDesigners.slice(0, 4).map((des) => (
                          <Link
                            key={des.id}
                            to={`/designers/${des.slug}`}
                            className="flex items-center min-h-11 px-3 py-2 text-sm rounded-md bg-white/60 border border-champagne/70 text-burgundy font-medium"
                          >
                            {des.labelName} ({des.city})
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="mt-5 border border-champagne">
                {user ? <Link to={dashboardRoute} className="block p-4 text-burgundy text-sm">My dashboard</Link>
                  : <AccountChoices onChoose={() => setIsMobileMenuOpen(false)} />}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
