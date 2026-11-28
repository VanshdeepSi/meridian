import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { REALMS, RealmId } from '../data/urjaData';
import { AadiDrawer } from './drawers/AadiDrawer';
import { VirasatDrawer } from './drawers/VirasatDrawer';
import { UdaanDrawer } from './drawers/UdaanDrawer';
import { VijayDrawer } from './drawers/VijayDrawer';

interface SpatialDrawerProps {
  realmId: RealmId | null;
  activeTab?: string;
  onClose: () => void;
  onSwitchRealm: (realm: RealmId, tab?: string) => void;
}

export const SpatialDrawer: React.FC<SpatialDrawerProps> = ({
  realmId,
  activeTab,
  onClose,
  onSwitchRealm,
}) => {
  useEffect(() => {
    if (!realmId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [realmId, onClose]);

  const meta = REALMS.find((r) => r.id === realmId) ?? null;

  return (
    <AnimatePresence>
      {realmId && meta && (
        <motion.aside
          key="spatial-drawer"
          initial={{ x: '100%', opacity: 0.6 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0.4 }}
          transition={{ type: 'spring', stiffness: 280, damping: 30 }}
          data-lenis-prevent
          className="fixed right-0 bottom-0 z-40 flex h-[84vh] w-full flex-col border-t border-white/15 bg-[#070C17]/88 text-[#F5F2EC] shadow-2xl backdrop-blur-2xl md:top-14 md:bottom-0 md:h-auto md:w-[44%] md:min-w-[430px] md:max-w-[660px] md:border-t-0 md:border-l"
        >
          {/* Drawer Header */}
          <div className="shrink-0 border-b border-white/10 px-5 pt-4 pb-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div
                  className="font-mono-tabular text-[10px] font-semibold tracking-[0.24em]"
                  style={{ color: meta.accent }}
                >
                  {meta.chapter} · {meta.sanskrit}
                </div>
                <h2 className="font-syne mt-0.5 text-lg font-bold tracking-wide text-white">
                  {meta.id === 'aadi' && 'Origin Sanctuary & Athlete Pass'}
                  {meta.id === 'virasat' && 'Heritage Dossier, Legends & Past URJA'}
                  {meta.id === 'udaan' && 'Live Broadcast, Scores & Campus Venues'}
                  {meta.id === 'vijay' && 'Predictions, Check-In, Points & Vault'}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close spatial drawer"
                className="flex h-8 w-8 items-center justify-center border border-white/15 bg-white/5 text-slate-300 transition hover:border-white/50 hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Quick Realm Switcher */}
            <div className="mt-3 grid grid-cols-4 gap-1 border border-white/10 bg-black/30 p-1">
              {REALMS.map((r, i) => {
                const selected = r.id === realmId;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => onSwitchRealm(r.id)}
                    className={`font-mono-tabular py-1 text-[10px] font-semibold tracking-[0.14em] transition ${
                      selected
                        ? 'bg-white/15 text-white'
                        : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                    }`}
                    style={selected ? { borderBottom: `2px solid ${r.accent}` } : undefined}
                  >
                    0{i + 1} {r.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scrollable Body */}
          <div
            data-lenis-prevent
            className="drawer-scroll flex-1 overflow-y-auto px-5 py-4 pb-10"
          >
            {realmId === 'aadi' && <AadiDrawer initialTab={activeTab} />}
            {realmId === 'virasat' && <VirasatDrawer />}
            {realmId === 'udaan' && <UdaanDrawer />}
            {realmId === 'vijay' && <VijayDrawer initialTab={activeTab} />}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
