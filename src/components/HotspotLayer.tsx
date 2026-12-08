import React from 'react';
import { REALMS, RealmId } from '../data/meridianData';

interface HotspotLayerProps {
  pinRefs: React.MutableRefObject<Record<RealmId, HTMLButtonElement | null>>;
  isValleyMap: boolean;
  drawerOpen: boolean;
  showIntroMark: boolean;
  onSelectRealm: (realm: RealmId) => void;
}

export const HotspotLayer: React.FC<HotspotLayerProps> = ({
  pinRefs,
  isValleyMap,
  drawerOpen,
  showIntroMark,
  onSelectRealm,
}) => {
  if (drawerOpen || showIntroMark) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
      {REALMS.map((realm, idx) => (
        <button
          key={realm.id}
          ref={(el) => {
            pinRefs.current[realm.id] = el;
          }}
          type="button"
          onClick={() => onSelectRealm(realm.id)}
          style={{ opacity: 0, transform: 'translate3d(-999px, -999px, 0)' }}
          className="pointer-events-auto group fixed top-0 left-0 max-w-[calc(100vw-24px)] transition-opacity duration-200 focus:outline-none"
        >
          {isValleyMap ? (
            <div className="flex items-center gap-2 border border-white/25 bg-[#070D19]/88 px-2.5 py-1.5 shadow-xl backdrop-blur-md transition group-hover:border-white/70 group-hover:bg-[#0D182D] sm:gap-2.5 sm:px-3">
              <span
                className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center rounded-full"
                style={{ backgroundColor: realm.accent }}
              >
                <span
                  className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full"
                  style={{ backgroundColor: realm.accent }}
                />
              </span>
              <span className="font-mono-tabular text-[10px] font-semibold tracking-widest whitespace-nowrap text-white sm:text-[11px]">
                0{idx + 1} · {realm.name}
              </span>
              <span className="font-mono-tabular hidden text-[10px] text-slate-300 sm:inline">
                FLY IN →
              </span>
            </div>
          ) : (
            <div className="flex max-w-[calc(100vw-28px)] items-center gap-2 border border-white/25 bg-[#070D19]/82 px-2.5 py-1.5 shadow-2xl backdrop-blur-md transition duration-200 group-hover:scale-105 group-hover:border-white/75 group-hover:bg-[#0C162B]/95 sm:px-3">
              <span className="relative flex h-2 w-2 shrink-0 items-center justify-center">
                <span
                  className="animate-pulse-ring absolute inline-flex h-3 w-3 rounded-full"
                  style={{ backgroundColor: realm.accent }}
                />
                <span
                  className="relative inline-flex h-2 w-2 rounded-full"
                  style={{ backgroundColor: realm.accent }}
                />
              </span>
              <span className="font-mono-tabular truncate text-[10px] font-semibold tracking-[0.12em] text-[#F5F2EC] sm:text-[11px]">
                {realm.hotspotLabel}
              </span>
            </div>
          )}
        </button>
      ))}
    </div>
  );
};
