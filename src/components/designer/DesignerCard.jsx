import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Star, ArrowUpRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { LivePhotoVideo } from '../animations/LivePhotoVideo';

export function DesignerCard({ designer }) {
  const { approvedProducts } = useStore();
  const designCount = approvedProducts.filter((p) => p.designerId === designer.id).length;

  return (
    <Link
      to={`/designers/${designer.slug}`}
      className="group block bg-white border border-champagne/80 hover:border-gold transition-all duration-300 ornamental-frame"
    >
      <div className="aspect-[4/3] overflow-hidden bg-beige relative">
        <LivePhotoVideo
          src={designer.avatar}
          secondarySrc={designer.coverImage}
          alt={designer.labelName}
          className="w-full h-full"
          stopLinkOnFirstTap
          badgePosition="top-left"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/70 via-transparent to-transparent" />
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-ivory">
          <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider bg-charcoal/70 px-2.5 py-1 border border-gold/40">
            <MapPin className="w-3 h-3 text-gold" /> {designer.city}
          </span>
          {designer.rating > 0 && (
            <span className="inline-flex items-center gap-1 text-xs bg-burgundy/90 px-2 py-0.5 border border-gold/40">
              <Star className="w-3 h-3 fill-gold text-gold" /> {designer.rating}
            </span>
          )}
        </div>
      </div>

      <div className="p-5 space-y-2">
        <p className="text-[11px] uppercase tracking-widest text-gold-dark font-medium">
          {designer.specialisation}
        </p>
        <h3 className="font-display text-xl text-burgundy group-hover:text-gold-dark transition-colors">
          {designer.labelName}
        </h3>
        <p className="text-xs text-secondary line-clamp-2 leading-relaxed">{designer.bio}</p>

        <div className="pt-3 border-t border-champagne/60 flex items-center justify-between text-xs">
          <span className="text-muted">{designCount} curated designs</span>
          <span className="inline-flex items-center gap-1 text-burgundy font-medium uppercase tracking-wider group-hover:text-gold-dark">
            View Collection <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
