import { useDialog } from '../../hooks/useDialog';
import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

export function Modal({ isOpen, onClose, title, subtitle, maxWidth = 'max-w-2xl', children, dark = false }) {
  const panel=useDialog(isOpen,onClose);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-charcoal/70 backdrop-blur-sm"
          />
          <motion.div
            ref={panel} tabIndex={-1} data-lenis-prevent aria-label={typeof title==="string"?title:"Details"} role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={`relative z-10 w-full ${maxWidth} border ${
              dark
                ? 'bg-[#1D0B12] border-gold/40 text-ivory'
                : 'bg-ivory border-champagne text-charcoal'
            } shadow-luxury max-h-[90dvh] flex flex-col`}
          >
            {(title || onClose) && (
              <div
                className={`flex items-start justify-between px-6 py-4 border-b ${
                  dark ? 'border-gold/20' : 'border-champagne/70'
                }`}
              >
                <div>
                  {title && (
                    <h3 className={`font-display text-xl ${dark ? 'text-ivory' : 'text-burgundy'}`}>
                      {title}
                    </h3>
                  )}
                  {subtitle && (
                    <p className={`text-xs mt-0.5 ${dark ? 'text-champagne' : 'text-muted'}`}>
                      {subtitle}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close modal"
                  className={`p-1.5 transition-colors ${
                    dark
                      ? 'text-champagne hover:text-gold'
                      : 'text-muted hover:text-burgundy'
                  }`}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}
            <div className="p-4 sm:p-6 overflow-y-auto overscroll-contain">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
