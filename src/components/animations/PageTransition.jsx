import React from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export function PageTransition({ children, pageTitle }) {
  React.useEffect(()=>{
    document.title=(pageTitle||'Assamese handloom')+' | xipini'
    const canonical=document.querySelector('link[rel="canonical"]')||document.createElement('link')
    canonical.rel='canonical'
    canonical.href=location.origin+location.pathname
    document.head.appendChild(canonical)
    return ()=>canonical.remove()
  },[pageTitle])
  const reduced = useReducedMotion();

  if (reduced) {
    return <div>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative"
    >
      {/* Brief Burgundy & Gold Textile Veil Sweep */}
      <motion.div
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0 }}
        transition={{ duration: 0.55, ease: [0.77, 0, 0.175, 1] }}
        style={{ transformOrigin: 'top' }}
        className="fixed inset-0 z-[70] bg-burgundy pointer-events-none flex items-center justify-center"
      >
        {pageTitle && (
          <span className="font-editorial italic text-2xl text-gold tracking-widest">
            {pageTitle}
          </span>
        )}
      </motion.div>
      {children}
    </motion.div>
  );
}
