import React from 'react';
import { Maximize2 } from 'lucide-react';
import { OriginsChapter } from './chapters/OriginsChapter';
import { GroundsChapter } from './chapters/GroundsChapter';
import { ArenaChapter } from './chapters/ArenaChapter';
import { HorizonChapter } from './chapters/HorizonChapter';

interface EditorialColumnProps {
  visible: boolean;
  horizonRequestedTab?: 'predict' | 'checkin' | 'leaderboard' | 'vault' | 'pass';
  onToggleFull3D: () => void;
}

export const EditorialColumn: React.FC<EditorialColumnProps> = ({
  visible,
  horizonRequestedTab,
  onToggleFull3D,
}) => {
  return (
    <div
      className={`relative z-10 transition-all duration-500 ease-out ${
        visible
          ? 'pointer-events-auto opacity-100 translate-x-0'
          : 'pointer-events-none opacity-0 lg:translate-x-[115%]'
      }`}
    >
      {/* Stage 0 Landing Spacer (0vh -> 100vh keeps 100% open 3D courtyard view) */}
      <div className="pointer-events-none h-screen w-full" />

      {/* Mobile 42vh Top Window Architectural Seam + [ FULL 3D ] Toggle */}
      <div className="sticky top-[42vh] z-30 flex items-center justify-between border-t border-b border-white/15 bg-[#070B14]/90 px-4 py-2 backdrop-blur-md lg:hidden">
        <span className="font-mono-tabular text-[9px] tracking-[0.2em] text-[#F59E0B]">
          MERIDIAN VALLEY
        </span>
        <button
          type="button"
          onClick={onToggleFull3D}
          className="font-mono-tabular flex items-center gap-1 rounded-[2px] border border-white/25 bg-white/10 px-2.5 py-1 text-[9px] font-semibold tracking-[0.14em] text-white"
        >
          <Maximize2 className="h-3 w-3" />
          <span>[ FULL 3D ]</span>
        </button>
      </div>

      {/* Right 40% Desktop Editorial Column / Mobile Story Column */}
      <div className="w-full px-3 py-8 sm:px-6 lg:ml-auto lg:mr-6 lg:w-[38%] lg:min-w-[380px] lg:max-w-[500px] lg:px-0 lg:py-12 xl:mr-10">
        <OriginsChapter />

        <div className="pointer-events-none h-[22vh] w-full" />

        <GroundsChapter />

        <div className="pointer-events-none h-[22vh] w-full" />

        <ArenaChapter />

        <div className="pointer-events-none h-[22vh] w-full" />

        <HorizonChapter requestedTab={horizonRequestedTab} />

        <div className="pointer-events-none h-[16vh] w-full" />
      </div>
    </div>
  );
};
