import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Facebook, Youtube, Mail, Phone, MapPin, ShieldCheck } from 'lucide-react';
import { XipiniLogo, KolkaDivider } from '../common/AssameseMotifs';

export function Footer() {
  return (
    <footer className="bg-charcoal text-champagne pt-8 pb-20 lg:pb-7 border-t-4 border-gold relative overflow-hidden">
      <div className="gamusa-border-top absolute top-0 left-0 right-0 opacity-75" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 pb-6 border-b border-gold/20">
          {/* Brand Intro */}
          <div className="lg:col-span-2 space-y-4">
            <XipiniLogo dark size="lg" />
            <p className="font-editorial italic text-xl text-champagne">
              "Weaving Tradition. Wearing Elegance."
            </p>
            <p className="text-sm text-champagne leading-relaxed max-w-md">
              xipini brings the timeless elegance of Assamese handloom Mekhela Sador, Assamese
              golden Muga, Pat, and ahimsa Eri silk into modern luxury fashion—connecting discerning
              patrons directly with Assam’s finest independent weaving houses.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="#instagram"
                aria-label="xipini Instagram"
                className="w-9 h-9 border border-gold/40 flex items-center justify-center text-champagne hover:bg-gold hover:text-charcoal transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="#facebook"
                aria-label="xipini Facebook"
                className="w-9 h-9 border border-gold/40 flex items-center justify-center text-champagne hover:bg-gold hover:text-charcoal transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="#youtube"
                aria-label="xipini YouTube"
                className="w-9 h-9 border border-gold/40 flex items-center justify-center text-champagne hover:bg-gold hover:text-charcoal transition-colors"
              >
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Shop Collections */}
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-gold font-semibold mb-4">
              Collections
            </h4>
            <ul className="space-y-2.5 text-sm text-champagne">
              <li><Link to="/collections/general" className="hover:text-gold transition-colors">General Collection</Link></li>
              <li><Link to="/collections/special" className="hover:text-gold transition-colors">Special & Bihu Edit</Link></li>
              <li><Link to="/collections/wedding-special" className="hover:text-gold transition-colors">Wedding Special</Link></li>
              <li><Link to="/collections/premium-lounge" className="hover:text-gold transition-colors">Premium Lounge</Link></li>
              <li><Link to="/custom-design" className="text-gold hover:underline">Custom Design</Link></li>
            </ul>
          </div>

          {/* Designers & Marketplace */}
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-gold font-semibold mb-4">
              Designers & Heritage
            </h4>
            <ul className="space-y-2.5 text-sm text-champagne">
              <li><Link to="/designers" className="hover:text-gold transition-colors">All Assamese Designers</Link></li>
              <li><Link to="/designer/register" className="text-champagne hover:text-gold font-medium transition-colors">Sell with xipini</Link></li>
              <li><Link to="/designer/login" className="hover:text-gold transition-colors">Designer sign in</Link></li>
              <li><Link to="/about" className="hover:text-gold transition-colors">About xipini & Craft</Link></li>
              <li><Link to="/admin/login" className="hover:text-gold transition-colors">Admin sign in</Link></li>
            </ul>
          </div>

          {/* Customer Concierge */}
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-gold font-semibold mb-4">
              Concierge & Policies
            </h4>
            <ul className="space-y-2.5 text-sm text-champagne">
              <li><Link to="/contact" className="hover:text-gold transition-colors">Contact Concierge</Link></li>
              <li><Link to="/shipping-returns" className="hover:text-gold transition-colors">Shipping & Returns</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-gold transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-gold transition-colors">Terms of Service</Link></li>
            </ul>
            <div className="mt-4 pt-4 border-t border-gold/15 space-y-1.5 text-xs text-champagne">
              <p className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-gold shrink-0" /> Panbazar, Guwahati, Assam</p>
              <p className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-gold shrink-0" /> +91 361 248 9100</p>
              <p className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-gold shrink-0" /> concierge@xipini.in</p>
            </div>
          </div>
        </div>

        <KolkaDivider className="my-4" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-champagne">
          <p>© {new Date().getFullYear()} xipini Heritage Couture Pvt. Ltd. Crafted in Assam.</p>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 border border-gold/30 text-champagne">
              <ShieldCheck className="w-3.5 h-3.5 text-gold" /> Silk Mark & GI Muga Assured
            </span>
            <span className="px-2.5 py-1 border border-ivory/20">UPI</span>
            <span className="px-2.5 py-1 border border-ivory/20">Visa / RuPay</span>
            <span className="px-2.5 py-1 border border-ivory/20">Net Banking</span>
            <span className="px-2.5 py-1 border border-ivory/20">COD</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
