'use client';

import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { VORTX_EASE } from './Motion';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  side?: 'right' | 'left';
  widthClassName?: string;
  ariaLabel?: string;
  children: React.ReactNode;
}

export function Drawer({
  open,
  onClose,
  side = 'right',
  widthClassName = 'w-full max-w-md',
  ariaLabel = 'Panel',
  children,
}: DrawerProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const slideX = side === 'right' ? '100%' : '-100%';

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-[#202020]/35 backdrop-blur-[2px]"
            onClick={onClose}
          />
          <div
            className={`absolute inset-y-0 ${
              side === 'right' ? 'right-0 pl-8 sm:pl-12' : 'left-0 pr-8 sm:pr-12'
            } max-w-full flex`}
          >
            <motion.div
              initial={{ x: slideX }}
              animate={{ x: 0 }}
              exit={{ x: slideX }}
              transition={{ duration: 0.28, ease: VORTX_EASE }}
              className={`h-full bg-surface ${
                side === 'right' ? 'border-l' : 'border-r'
              } border-hairline flex flex-col elevated ${widthClassName}`}
            >
              {children}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
