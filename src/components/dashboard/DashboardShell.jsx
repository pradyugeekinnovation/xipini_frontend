import { useDialog } from '../../hooks/useDialog';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Bell, ExternalLink, LogOut } from 'lucide-react';
import { XipiniLogo } from '../common/AssameseMotifs';

export function DashboardShell({
  roleTitle,
  userName,
  userSubtitle,
  navItems,
  activeTab,
  onTabChange,
  onLogout,
  unreadCount = 0,
  onNotificationClick,
  accentDark = false,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const sidebar=useDialog(sidebarOpen,()=>setSidebarOpen(false));
  React.useEffect(()=>{
    const media=window.matchMedia('(min-width: 1024px)');
    const close=()=>{if(media.matches)setSidebarOpen(false);};
    media.addEventListener('change',close);
    return ()=>media.removeEventListener('change',close);
  },[]);
  React.useEffect(()=>{window.scrollTo(0,0);},[activeTab]);
  return (
    <div className="studio-workspace min-h-screen bg-ivory flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="lg:hidden bg-white border-b border-champagne px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => setSidebarOpen(true)} aria-expanded={sidebarOpen} aria-controls="studio-nav" aria-label="Open menu">
            <Menu className="w-5 h-5 text-burgundy" />
          </button>
          <XipiniLogo size="sm" />
        </div>
        <div className="flex items-center gap-3">
          {onNotificationClick && (
            <button type="button" aria-label="Notifications" onClick={onNotificationClick} className="relative p-1.5">
              <Bell className="w-5 h-5 text-burgundy" />
              {unreadCount > 0 && (
                <span className="absolute top-0 right-0 w-4 h-4 rounded-full bg-gold text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
          )}
          <Link to="/" className="text-xs text-burgundy underline">
            Store
          </Link>
        </div>
      </header>

      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-charcoal/50 z-40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside ref={sidebar} id="studio-nav" tabIndex={-1} aria-label="Workspace navigation" role={sidebarOpen?"dialog":undefined} aria-modal={sidebarOpen||undefined}
        className={`fixed lg:sticky top-0 left-0 z-50 h-dvh w-64 shrink-0 flex flex-col border-r transition-transform duration-300 lg:translate-x-0 lg:visible ${
          sidebarOpen ? 'translate-x-0 visible' : '-translate-x-full invisible'
        } ${
          accentDark
            ? 'bg-burgundy-dark border-gold/25 text-ivory'
            : 'bg-white border-champagne text-charcoal'
        }`}
      >
        <div
          className={`px-5 py-5 border-b flex items-center justify-between ${
            accentDark ? 'border-gold/20' : 'border-champagne'
          }`}
        >
          <div>
            <Link to="/">
              <XipiniLogo dark={accentDark} size="sm" />
            </Link>
            <p className={`text-[10px] uppercase tracking-[0.22em] mt-1 ${accentDark ? 'text-gold' : 'text-gold-dark'}`}>
              {roleTitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2" data-initial-focus
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className={`px-5 py-3.5 border-b ${accentDark ? 'border-gold/15' : 'border-champagne/60'}`}>
          <p className={`text-sm font-medium truncate ${accentDark ? 'text-ivory' : 'text-burgundy'}`}>
            {userName}
          </p>
          {userSubtitle && (
            <p className={`text-[11px] truncate ${accentDark ? 'text-champagne' : 'text-muted'}`}>
              {userSubtitle}
            </p>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key} aria-current={active?"page":undefined}
                type="button"
                onClick={() => {
                  onTabChange(item.key);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 text-xs font-medium transition-colors text-left ${
                  active
                    ? accentDark
                      ? 'bg-gold text-charcoal'
                      : 'bg-peacock text-ivory'
                    : accentDark
                    ? 'text-champagne hover:bg-ivory/10'
                    : 'text-charcoal hover:bg-beige'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  {Icon && <Icon className="w-4 h-4 shrink-0" />}
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.5 text-[10px] font-semibold rounded-full ${
                      active ? 'bg-ivory text-burgundy' : 'bg-gold text-charcoal'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className={`p-3 border-t space-y-1.5 ${accentDark ? 'border-gold/20' : 'border-champagne'}`}>
          <Link
            to="/"
            className={`w-full flex items-center gap-2 px-3 py-2 text-xs transition-colors ${
              accentDark ? 'text-champagne hover:text-gold' : 'text-secondary hover:text-burgundy'
            }`}
          >
            <ExternalLink className="w-4 h-4" />
            <span>View Customer Storefront</span>
          </Link>
          <button
            type="button"
            onClick={onLogout}
            className={`w-full flex items-center gap-2 px-3 py-2 text-xs transition-colors ${
              accentDark ? 'text-rose-300 hover:bg-rose-950/40' : 'text-rose-700 hover:bg-rose-50'
            }`}
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="studio-heading hidden lg:flex items-center justify-between bg-white border-b border-champagne px-8 py-4 sticky top-0 z-20">
          <h1 className="font-display text-2xl text-burgundy">
            {navItems.find((i) => i.key === activeTab)?.label || roleTitle}
          </h1>
          <div className="flex items-center gap-4">
            {onNotificationClick && (
              <button
                type="button"
                onClick={onNotificationClick}
                className="relative inline-flex items-center gap-1.5 px-3 py-1.5 border border-champagne text-xs hover:border-burgundy"
              >
                <Bell className="w-4 h-4 text-burgundy" />
                <span>Notifications</span>
                {unreadCount > 0 && (
                  <span className="px-1.5 py-0.2 bg-burgundy text-ivory text-[10px] rounded-full">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}
            <Link
              to="/"
              className="text-xs uppercase tracking-widest text-burgundy hover:text-gold-dark font-medium"
            >
              Visit Storefront →
            </Link>
          </div>
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <h1 className="lg:hidden font-display text-2xl text-burgundy mb-4">{navItems.find(i=>i.key===activeTab)?.label||roleTitle}</h1>
          {children}</main>
      </div>
    </div>
  );
}
