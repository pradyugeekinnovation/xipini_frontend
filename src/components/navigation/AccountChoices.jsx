import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Store } from 'lucide-react';

export function AccountChoices({ onChoose }) {
  return (
    <div className="text-charcoal text-left normal-case tracking-normal">
      <section className="p-5 bg-[#fffaf3]">
        <h2 className="flex items-center gap-2 font-display text-xl text-burgundy">
          <ShoppingBag size={18} aria-hidden="true" /> Shop with xipini
        </h2>
        <p className="mt-1.5 mb-4 text-xs leading-5 text-secondary">Track orders and save your favourites.</p>
        <Link to="/login" onClick={onChoose}
          className="flex min-h-11 items-center justify-center gap-3 bg-burgundy text-ivory hover:bg-maroon text-sm font-medium">
          Customer sign in <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <p className="text-center text-xs mt-3">
          New here?{' '}
          <Link to="/register" onClick={onChoose} className="inline-block py-1 text-burgundy font-medium underline underline-offset-4">
            Create a customer account
          </Link>
        </p>
      </section>
      <section className="p-5 border-t border-champagne bg-beige">
        <h2 className="flex items-center gap-2 font-display text-xl text-burgundy">
          <Store size={18} aria-hidden="true" /> Sell with xipini
        </h2>
        <p className="mt-1.5 mb-3 text-xs leading-5 text-secondary">For designers, boutiques and weavers.</p>
        <Link to="/designer/login" onClick={onChoose}
          className="flex min-h-11 items-center justify-center gap-3 border border-burgundy text-burgundy hover:bg-white/60 text-sm font-medium">
          Designer sign in <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <p className="text-center text-xs mt-3">
          New seller?{' '}
          <Link to="/designer/register" onClick={onChoose} className="inline-block py-1 text-burgundy font-medium underline underline-offset-4">
            Apply to sell
          </Link>
        </p>
      </section>
    </div>
  );
}
