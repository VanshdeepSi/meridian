import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useMeridian } from '../context/ArenaStore';

export const ToastBar: React.FC = () => {
  const { toasts, dismissToast } = useMeridian();

  return (
    <div className="pointer-events-none fixed right-4 bottom-20 z-50 flex flex-col gap-2 sm:right-6">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-auto flex items-start gap-3 border border-white/15 bg-[#090F1D]/90 px-4 py-3 text-left shadow-2xl backdrop-blur-xl"
            style={{ borderLeft: `3px solid ${toast.accent ?? '#F59E0B'}` }}
          >
            <div className="min-w-0 flex-1">
              <div className="font-clash text-xs font-bold tracking-wider text-white uppercase">
                {toast.title}
              </div>
              {toast.subtitle && (
                <div className="font-mono-tabular mt-0.5 text-[11px] text-slate-300">
                  {toast.subtitle}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-slate-400 transition hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
