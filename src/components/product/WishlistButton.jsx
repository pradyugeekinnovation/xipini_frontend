import React from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';

export function WishlistButton({ productId, productName, className = '' }) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const active = isWishlisted(productId);

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 1.35 }}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(productId, productName);
      }}
      aria-label={active ? 'Remove from wishlist' : 'Add to wishlist'}
      className={`w-9 h-9 flex items-center justify-center border transition-colors ${
        active
          ? 'bg-burgundy border-burgundy text-ivory'
          : 'bg-ivory/90 border-champagne text-burgundy hover:border-gold'
      } ${className}`}
    >
      <Heart className={`w-4 h-4 ${active ? 'fill-gold text-gold' : ''}`} />
    </motion.button>
  );
}
