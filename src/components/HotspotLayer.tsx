import React from 'react';
import { REALMS, RealmId } from '../data/meridianData';

interface HotspotLayerProps {
  pinRefs: React.MutableRefObject<Record<RealmId, HTMLButtonElement | null>>;
  isValleyMap: boolean;
  onSelectRealm: (realm: RealmId) => void;
}

export const HotspotLayer: React.FC<HotspotLayerProps> = ({
  pinRefs,
  isValleyMap,
  onSelectRealm,
}) => {
  if (!isValleyMap) return null;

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
          className="pointer-events-auto group fixed top-0 left-0 flex items-center gap-2 transition-opacity duration-200 focus:outline-none"
        >
          <span
            className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center rounded-full"
            style={{ backgroundColor: realm.accent }}
          >
            <span
              className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full"
              style={{ backgroundColor: realm.accent }}
            />
          </span>
          <span className="font-mono-telemetry text-[11px] tracking-[0.14em] text-white/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)] transition-colors group-hover:text-white">
            0{idx + 1} {realm.name}
          </span>
        </button>
      ))}
    </div>
  );
};
