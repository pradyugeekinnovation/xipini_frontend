import { PageLoader } from './components/animations/PageLoader';
import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence, MotionConfig } from 'framer-motion';

import { NotificationProvider } from './context/NotificationContext';
import { UIProvider } from './context/UIContext';
import { StoreProvider } from './context/StoreContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';

import { CustomerLayout } from './components/layout/CustomerLayout';
import { RoleGuard } from './routes/RoleGuard';

const CustomDesignPage = React.lazy(()=>import('./pages/customise/CustomDesignPage').then(m=>({default:m.CustomDesignPage})));
const HomePage = React.lazy(()=>import('./pages/home/HomePage').then(m=>({default:m.HomePage})));
const GeneralCollectionPage = React.lazy(()=>import('./pages/collections/GeneralCollectionPage').then(m=>({default:m.GeneralCollectionPage})));
const SpecialCollectionPage = React.lazy(()=>import('./pages/collections/SpecialCollectionPage').then(m=>({default:m.SpecialCollectionPage})));
const WeddingSpecialPage = React.lazy(()=>import('./pages/wedding/WeddingSpecialPage').then(m=>({default:m.WeddingSpecialPage})));
const PremiumLoungePage = React.lazy(()=>import('./pages/premium/PremiumLoungePage').then(m=>({default:m.PremiumLoungePage})));
const DesignersPage = React.lazy(()=>import('./pages/designers/DesignersPage').then(m=>({default:m.DesignersPage})));
const DesignerProfilePage = React.lazy(()=>import('./pages/designers/DesignerProfilePage').then(m=>({default:m.DesignerProfilePage})));
const ProductDetailPage = React.lazy(()=>import('./pages/product/ProductDetailPage').then(m=>({default:m.ProductDetailPage})));
const CartPage = React.lazy(()=>import('./pages/cart/CartPage').then(m=>({default:m.CartPage})));
const CheckoutPage = React.lazy(()=>import('./pages/cart/CheckoutPage').then(m=>({default:m.CheckoutPage})));
const OrderConfirmationPage = React.lazy(()=>import('./pages/cart/OrderConfirmationPage').then(m=>({default:m.OrderConfirmationPage})));
import { AboutPage, ContactPage, PolicyPage, NotFoundPage } from './pages/info/InfoPages';

const CustomerLoginPage = React.lazy(()=>import('./pages/auth/CustomerLoginPage').then(m=>({default:m.CustomerLoginPage})));
const CustomerRegisterPage = React.lazy(()=>import('./pages/auth/CustomerRegisterPage').then(m=>({default:m.CustomerRegisterPage})));
const DesignerLoginPage = React.lazy(()=>import('./pages/auth/DesignerLoginPage').then(m=>({default:m.DesignerLoginPage})));
const DesignerRegisterPage = React.lazy(()=>import('./pages/auth/DesignerRegisterPage').then(m=>({default:m.DesignerRegisterPage})));
const AdminLoginPage = React.lazy(()=>import('./pages/auth/AdminLoginPage').then(m=>({default:m.AdminLoginPage})));

const CustomerDashboardPage = React.lazy(()=>import('./pages/account/CustomerDashboardPage').then(module=>({default:module.CustomerDashboardPage})))
const DesignerPortalPage = React.lazy(()=>import('./pages/designer-panel/DesignerPortalPage').then(m=>({default:m.DesignerPortalPage})));
const DesignerDashboardPage = React.lazy(()=>import('./pages/designer-panel/DesignerDashboardPage').then(module=>({default:module.DesignerDashboardPage})))
const AdminDashboardPage = React.lazy(()=>import('./pages/admin/AdminDashboardPage').then(module=>({default:module.AdminDashboardPage})))

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

const SHIPPING_SECTIONS = [
  {
    heading: 'Complimentary Insured Shipping',
    body: 'Displayed prices include delivery. Items sharing a pickup location and seller may qualify for combined delivery savings. Check your PIN at checkout.',
  },
  {
    heading: 'Weave Preparation & Dispatch',
    body: 'Ready-to-ship Mekhela Sadors dispatch within 48 hours from Guwahati. Bespoke customised weaves and bridal sets require 14–45 days on the loom depending on motif complexity.',
  },
  {
    heading: '7-Day Heritage Exchange',
    body: 'Unworn, unaltered garments with original GI Silk Mark seals intact may be exchanged within 7 days of delivery. Bespoke custom orders are non-returnable unless damaged in transit.',
  },
];

const PRIVACY_SECTIONS = [
  {
    heading: 'Information We Safeguard',
    body: 'xipini collects only necessary shipping, measurement, and contact details required to fulfil your handloom orders and bespoke weaving commissions.',
  },
  {
    heading: 'Patron Confidentiality',
    body: 'Your personal details and custom bridal briefs are shared exclusively with the assigned Assamese designer atelier fulfilling your order.',
  },
];

const TERMS_SECTIONS = [
  {
    heading: 'Handloom Authenticity & Natural Variations',
    body: 'Because every xipini Mekhela Sador is genuinely handwoven on wooden looms across Assam, subtle variations in slub texture and thread tension are hallmarks of authentic craftsmanship.',
  },
  {
    heading: 'Multi-Designer Marketplace Governance',
    body: 'All independent designer studios featured on xipini undergo curation verification and product approval before publication.',
  },
];

function AppRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Customer Storefront */}
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/collections/general" element={<GeneralCollectionPage />} />
          <Route path="/collections/special" element={<SpecialCollectionPage />} />
          <Route path="/collections/wedding-special" element={<WeddingSpecialPage />} />
          <Route path="/collections/premium-lounge" element={<PremiumLoungePage />} />
          <Route path="/designers" element={<DesignersPage />} />
          <Route path="/designers/:slug" element={<DesignerProfilePage />} />
          <Route path="/designer-portal" element={<DesignerPortalPage />} />
          <Route path="/designer/portal" element={<DesignerPortalPage />} />
          <Route path="/custom-design" element={<CustomDesignPage />} />
          <Route path="/customise" element={<Navigate replace to={{ pathname: "/custom-design", search: location.search, hash: location.hash }} />} />
          <Route path="/product/:slug" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/order-confirmation" element={<OrderConfirmationPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route
            path="/shipping-returns"
            element={
              <PolicyPage
                title="Shipping & Returns"
                subtitle="Insured handloom transit from Assam to your wardrobe."
                sections={SHIPPING_SECTIONS}
              />
            }
          />
          <Route
            path="/privacy-policy"
            element={
              <PolicyPage
                title="Privacy Policy"
                subtitle="How xipini protects your patron profile and bespoke briefs."
                sections={PRIVACY_SECTIONS}
              />
            }
          />
          <Route
            path="/terms"
            element={
              <PolicyPage
                title="Terms of Service"
                subtitle="Marketplace charter for patrons and Assamese weaving ateliers."
                sections={TERMS_SECTIONS}
              />
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Auth Routes */}
        <Route path="/login" element={<CustomerLoginPage />} />
        <Route path="/register" element={<CustomerRegisterPage />} />
        <Route path="/designer/login" element={<DesignerLoginPage />} />
        <Route path="/designer/register" element={<DesignerRegisterPage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* Protected Role Dashboards */}
        <Route path="/account" element={<Navigate to="/account/dashboard" replace />} />
        <Route
          path="/account/*"
          element={
            <RoleGuard allowedRole="customer" loginPath="/login">
              <CustomerDashboardPage />
            </RoleGuard>
          }
        />
        <Route path="/designer" element={<Navigate to="/designer/dashboard" replace />} />
        <Route
          path="/designer/dashboard"
          element={
            <RoleGuard allowedRole="designer" loginPath="/designer/login">
              <DesignerDashboardPage />
            </RoleGuard>
          }
        />
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route
          path="/admin/dashboard"
          element={
            <RoleGuard allowedRole="admin" loginPath="/admin/login">
              <AdminDashboardPage />
            </RoleGuard>
          }
        />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user"><BrowserRouter>
      <ScrollToTop />
        <UIProvider>
          <StoreProvider>
            <AuthProvider>
              <NotificationProvider>
              <CartProvider>
                <WishlistProvider>
                  <Toaster
                    position="top-right"
                    toastOptions={{
                      style: {
                        background: '#FFF9F0',
                        color: '#252322',
                        border: '1px solid #C6A15B',
                        fontFamily: 'Poppins, sans-serif',
                        fontSize: '13px',
                      },
                    }}
                  />
                  <React.Suspense fallback={<PageLoader/>}><AppRoutes /></React.Suspense>
                </WishlistProvider>
              </CartProvider>
              </NotificationProvider>
            </AuthProvider>
          </StoreProvider>
        </UIProvider>
    </BrowserRouter></MotionConfig>
  );
}
