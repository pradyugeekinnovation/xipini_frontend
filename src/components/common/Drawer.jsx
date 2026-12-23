import { useDialog } from '../../hooks/useDialog';
import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

export function Drawer({ isOpen, onClose, title, side = 'right', widthClass = 'max-w-md', children }) {
  const panel=useDialog(isOpen,onClose);

  const initialX = side === 'right' ? '100%' : '-100%';

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-charcoal/60 backdrop-blur-[2px]"
          />
          <motion.aside ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} data-lenis-prevent
            initial={{ x: initialX }}
            animate={{ x: 0 }}
            exit={{ x: initialX }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className={`relative z-10 w-full ${widthClass} bg-ivory h-full shadow-2xl border-champagne flex flex-col ${
              side === 'right' ? 'ml-auto border-l' : 'mr-auto border-r'
            }`}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-champagne/80">
              <h3 className="font-display text-xl text-burgundy">{title}</h3>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="p-1.5 text-secondary hover:text-burgundy transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">{children}</div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
