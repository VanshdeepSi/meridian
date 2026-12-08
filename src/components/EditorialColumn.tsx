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
  focusMode: boolean;
  onToggleFocusMode: () => void;
}

export const EditorialColumn: React.FC<EditorialColumnProps> = ({
  activeChapterId,
  progress,
  visible,
  focusMode,
  onToggleFocusMode,
}) => {
  const isLightZone = progress < 0.54;
  const showStage = (visible && activeChapterId !== null) || focusMode;
  const effectiveChapter = activeChapterId ?? 'grounds';

  return (
    <>
      {/* Adaptive Edge-Feather Contrast Scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 transition-opacity duration-500 ease-out"
        style={{
          opacity: showStage ? 1 : 0,
        }}
      >
        {focusMode ? (
          <div
            className="h-full w-full transition-colors duration-500"
            style={{
              backgroundColor: isLightZone
                ? 'rgba(246, 241, 232, 0.94)'
                : 'rgba(8, 11, 17, 0.92)',
            }}
          />
        ) : (
          <>
            <div
              className="hidden h-full w-full transition-colors duration-700 lg:block"
              style={{
                background: isLightZone
                  ? 'linear-gradient(270deg, rgba(247,242,233,0.93) 0%, rgba(247,242,233,0.75) 30%, rgba(247,242,233,0.34) 46%, rgba(247,242,233,0) 66%)'
                  : 'linear-gradient(270deg, rgba(9,11,16,0.93) 0%, rgba(9,11,16,0.74) 34%, rgba(9,11,16,0.34) 50%, rgba(9,11,16,0) 68%)',
              }}
            />
            <div
              className="block h-full w-full transition-colors duration-700 lg:hidden"
              style={{
                background: isLightZone
                  ? 'linear-gradient(0deg, rgba(247,242,233,0.96) 0%, rgba(247,242,233,0.85) 54%, rgba(247,242,233,0) 80%)'
                  : 'linear-gradient(0deg, rgba(9,11,16,0.95) 0%, rgba(9,11,16,0.82) 54%, rgba(9,11,16,0) 80%)',
              }}
            />
          </>
        )}
      </div>

      {/* Fixed Spatial Editorial Stage — ONLY ONE chapter mounted at a time */}
      {showStage && (
        <aside
          aria-live="polite"
          onWheelCapture={(e) => e.stopPropagation()}
          onTouchMoveCapture={(e) => e.stopPropagation()}
          className={
            focusMode
              ? 'pointer-events-none fixed inset-0 z-20 flex items-center justify-center px-5 pt-20 pb-8 sm:px-10'
              : 'pointer-events-none fixed inset-x-0 bottom-0 z-20 flex max-h-[82vh] items-end justify-end px-5 pb-6 sm:px-10 lg:inset-y-0 lg:max-h-none lg:items-center lg:px-0 lg:py-20'
          }
        >
          <div
            key={`${effectiveChapter}-${focusMode ? 'focus' : 'spatial'}`}
            className={`animate-chapter-reveal pointer-events-auto editorial-scroll overscroll-contain overflow-y-auto pr-1 ${
              focusMode
                ? 'max-h-[calc(100vh-116px)] w-full max-w-[920px]'
                : 'max-h-[70vh] w-full max-w-[460px] lg:mr-[clamp(24px,5vw,72px)] lg:max-h-[calc(100vh-130px)]'
            }`}
          >
            {effectiveChapter === 'origins' && (
              <OriginsChapter focusMode={focusMode} onToggleFocusMode={onToggleFocusMode} />
            )}
            {effectiveChapter === 'grounds' && (
              <GroundsChapter focusMode={focusMode} onToggleFocusMode={onToggleFocusMode} />
            )}
            {effectiveChapter === 'arena' && (
              <ArenaChapter focusMode={focusMode} onToggleFocusMode={onToggleFocusMode} />
            )}
            {effectiveChapter === 'horizon' && (
              <HorizonChapter focusMode={focusMode} onToggleFocusMode={onToggleFocusMode} />
            )}
          </div>
        </aside>
      )}
    </>
  );
};
