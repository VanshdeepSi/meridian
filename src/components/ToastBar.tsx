import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useMeridian } from '../context/ArenaStore';

export const ToastBar: React.FC = () => {
  const { toasts, dismissToast } = useMeridian();

  return (
    <div className="pointer-events-none fixed top-16 right-4 z-50 flex max-w-[calc(100vw-32px)] flex-col gap-2 sm:top-auto sm:right-auto sm:bottom-7 sm:left-10">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto flex items-start gap-4 border-l-2 bg-[#090C12]/75 px-4 py-2.5 text-left backdrop-blur-md"
            style={{ borderLeftColor: toast.accent ?? '#F59E0B' }}
          >
            <div className="min-w-0">
              <div className="font-ui text-[12px] font-medium text-[#F5F3EE]">
                {toast.title}
              </div>
              {toast.subtitle && (
                <div className="font-mono-telemetry mt-0.5 text-[10.5px] text-white/55">
                  {toast.subtitle}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="mt-0.5 text-white/40 transition hover:text-white"
              aria-label="Dismiss notice"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
