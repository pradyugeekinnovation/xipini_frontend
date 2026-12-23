import React from 'react';
import { Outlet } from 'react-router-dom';
import { useLenis } from '../../hooks/useLenis';
import { Header } from '../navigation/Header';
import { Footer } from '../layout/Footer';
import { MobileBottomNav } from '../navigation/MobileBottomNav';
import { SearchOverlay } from '../navigation/SearchOverlay';
import { CartDrawer } from '../cart/CartDrawer';
import { ProductQuickView } from '../product/ProductQuickView';
import { PrivateAppointmentModal } from '../common/PrivateAppointmentModal';
import { CustomCursor } from '../animations/CustomCursor';
import { ScrollProgressThread } from '../animations/ScrollProgressThread';

export function CustomerLayout() {
  useLenis(true);

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-charcoal">
      <a className="skip-link" href="#store-content">Skip to content</a>
      <ScrollProgressThread />
      <CustomCursor />
      <Header />
      <SearchOverlay />
      <CartDrawer />
      <ProductQuickView />
      <PrivateAppointmentModal />

      <main id="store-content" tabIndex={-1} className="flex-1 min-w-0 pt-[var(--header-height)]">
        <React.Suspense fallback={<p role="status" className="p-10 text-burgundy min-h-screen">Loading...</p>}><Outlet /></React.Suspense>
      </main>

      <Footer />
      <MobileBottomNav />
    </div>
  );
}
