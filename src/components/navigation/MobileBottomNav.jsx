import { AccountChoices } from './AccountChoices';
import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Grid, Sparkles, Heart, User } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';

export function MobileBottomNav() {
  const { wishlistIds } = useWishlist();
  const { user } = useAuth();

  const choices = React.useRef(null);
  const showChoices = !user && typeof HTMLElement !== 'undefined' && 'showPopover' in HTMLElement.prototype;
  const accountTo =
    user?.role === 'admin'
      ? '/admin/dashboard'
      : user?.role === 'designer'
      ? '/designer/dashboard'
      : user
      ? '/account/dashboard'
      : '/login';

  const items = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/collections/general', label: 'Collections', icon: Grid },
    { to: '/designers', label: 'Designers', icon: Sparkles },
    { to: '/account/dashboard?tab=wishlist', label: 'Wishlist', icon: Heart, badge: wishlistIds.length },
    { to: accountTo, label: 'Account', icon: User },
  ];

  return (
    <nav aria-label="Mobile navigation" className="mobile-links lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-ivory/95 backdrop-blur-md border-t border-champagne px-2 py-1.5 flex items-center justify-between">
      {showChoices && (
        <div ref={choices} popover="auto" id="mobile-account-choices" data-lenis-prevent
          className="fixed inset-x-0 top-auto bottom-16 mx-auto w-[21rem] max-w-[92vw] max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain border border-champagne border-t-2 border-t-gold shadow-2xl">
          <AccountChoices onChoose={() => choices.current?.hidePopover()} />
        </div>
      )}
      {items.map(({ to, label, icon: Icon, badge }) => showChoices && label === 'Account' ? (
        <button key={label} type="button" popovertarget="mobile-account-choices"
          className="flex flex-1 min-w-0 min-h-11 justify-center flex-col items-center gap-1 px-0.5 py-1 text-[10px] text-secondary">
          <Icon className="w-4 h-4" />
          <span>{label}</span>
        </button>
      ) : (
        <NavLink
          key={label}
          to={to}
          className={({ isActive }) =>
            `relative flex flex-1 min-w-0 min-h-11 justify-center flex-col items-center gap-0.5 px-0.5 py-1 text-[10px] ${
              isActive ? 'text-burgundy font-semibold' : 'text-secondary'
            }`
          }
        >
          <Icon className="w-4 h-4" />
          <span>{label}</span>
          {badge > 0 && (
            <span className="absolute top-0 right-1 w-3.5 h-3.5 rounded-full bg-gold text-charcoal text-[9px] flex items-center justify-center font-semibold">
              {badge}
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
