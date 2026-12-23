import { initialDesigners } from './designersData';
import { initialProducts } from './productsData';
import { collectionsData, categoriesData } from './collectionsData';
export const initialCmsSettings = {
  announcementMessages: [
    'Discover the elegance of authentic Assamese handloom.',
    'Special collections for your most memorable occasions.',
    'Meet the designers shaping modern Assamese fashion.',
    'Custom-designed Mekhela Sador, made just for you.',
  ],
  heroHeading: 'An Elegance Woven Through Generations',
  heroSubtitle:
    'Discover the timeless beauty of Assamese Mekhela Sador, where tradition meets contemporary elegance.',
  heroImage: '/images/hero-mekhela.jpg',
  weddingHeading: 'Your Wedding. Your Tradition. Your Timeless Elegance.',
  weddingImage: '/images/bridal-mekhela.jpg',
  newsletterHeading: 'Stay Woven Into Our World.',
  promoBannerText: 'Bohag Bihu & Bridal Edit 2026 — Complimentary Muslin Heirloom Storage Wrap on All Silk Orders',
  sectionOrder: ['hero', 'collections', 'bestsellers', 'designers', 'heritage', 'special', 'wedding', 'customise', 'lounge', 'testimonials', 'social', 'newsletter'],
};

export const initialStoreSettings = {
  storeName: 'xipini',
  tagline: 'Weaving Tradition. Wearing Elegance.',
  contactEmail: 'concierge@xipini.in',
  contactPhone: '+91 361 248 9100',
  city: 'Guwahati, Assam',
  address: 'House 14, Panbazar Heritage Lane, Guwahati, Assam 781001',
  currency: 'INR',
  gstDisplay: '5% Handloom GST Included',
  freeShippingThreshold: 15000,
  flatShippingFee: 450,
  defaultCommissionRate: 15,
  requireDesignApproval: true,
  requireDesignerVerification: true,
};

export const dataService = {
  getInitialData() {
    return {
      designers: initialDesigners,
      products: initialProducts,
      collections: collectionsData,
      categories: categoriesData,
      cms: initialCmsSettings,
      settings: initialStoreSettings,
    };
  },
};
