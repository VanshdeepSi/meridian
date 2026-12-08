import React from 'react';
import { RealmId } from '../data/meridianData';
import { OriginsChapter } from './chapters/OriginsChapter';
import { GroundsChapter } from './chapters/GroundsChapter';
import { ArenaChapter } from './chapters/ArenaChapter';
import { HorizonChapter } from './chapters/HorizonChapter';

interface EditorialColumnProps {
  activeChapterId: RealmId | null;
  progress: number;
  visible: boolean;
  originsRequestedTab?: 'disciplines' | 'pass';
  horizonRequestedTab?: 'predict' | 'checkin' | 'leaderboard' | 'vault' | 'pass';
}

export const EditorialColumn: React.FC<EditorialColumnProps> = ({
  activeChapterId,
  progress,
  visible,
  originsRequestedTab,
  horizonRequestedTab,
}) => {
  const isLightZone = progress < 0.54;
  const showStage = visible && activeChapterId !== null;

  return (
    <>
      {/* Adaptive Edge-Feather Contrast Scrim — zero box edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 transition-opacity duration-500 ease-out"
        style={{
          opacity: showStage ? 1 : 0,
        }}
      >
        <div
          className="hidden h-full w-full transition-colors duration-700 lg:block"
          style={{
            background: isLightZone
              ? 'linear-gradient(270deg, rgba(247,242,233,0.92) 0%, rgba(247,242,233,0.72) 28%, rgba(247,242,233,0.34) 44%, rgba(247,242,233,0) 64%)'
              : 'linear-gradient(270deg, rgba(9,11,16,0.92) 0%, rgba(9,11,16,0.74) 32%, rgba(9,11,16,0.34) 48%, rgba(9,11,16,0) 68%)',
          }}
        />
        <div
          className="block h-full w-full transition-colors duration-700 lg:hidden"
          style={{
            background: isLightZone
              ? 'linear-gradient(0deg, rgba(247,242,233,0.95) 0%, rgba(247,242,233,0.82) 48%, rgba(247,242,233,0) 76%)'
              : 'linear-gradient(0deg, rgba(9,11,16,0.94) 0%, rgba(9,11,16,0.78) 48%, rgba(9,11,16,0) 76%)',
          }}
        />
      </div>

      {/* Fixed Spatial Editorial Stage — ONLY ONE chapter mounted at a time */}
      {showStage && (
        <aside
          aria-live="polite"
          className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex max-h-[82vh] items-end justify-end px-6 pb-8 sm:px-10 lg:inset-y-0 lg:max-h-none lg:items-center lg:px-0 lg:py-20"
        >
          <div
            key={activeChapterId}
            className="animate-chapter-reveal pointer-events-auto editorial-scroll max-h-[68vh] w-full max-w-[440px] overflow-y-auto pr-1 lg:mr-[clamp(24px,5vw,72px)] lg:max-h-[calc(100vh-140px)]"
          >
            {activeChapterId === 'origins' && (
              <OriginsChapter requestedTab={originsRequestedTab} />
            )}
            {activeChapterId === 'grounds' && <GroundsChapter />}
            {activeChapterId === 'arena' && <ArenaChapter />}
            {activeChapterId === 'horizon' && (
              <HorizonChapter requestedTab={horizonRequestedTab} />
            )}
          </div>
        </aside>
      )}
    </>
  );
};
