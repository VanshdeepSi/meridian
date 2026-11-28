import React from 'react';
import { Maximize2 } from 'lucide-react';
import { AadiChapter } from './chapters/AadiChapter';
import { VirasatChapter } from './chapters/VirasatChapter';
import { UdaanChapter } from './chapters/UdaanChapter';
import { VijayChapter } from './chapters/VijayChapter';

interface EditorialColumnProps {
  visible: boolean;
  vijayRequestedTab?: 'predict' | 'checkin' | 'points' | 'goodies' | 'app';
  onToggleFull3D: () => void;
}

export const EditorialColumn: React.FC<EditorialColumnProps> = ({
  visible,
  vijayRequestedTab,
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
      {/* Stage 0 Landing Spacer (0vh -> 100vh stays 100% unobstructed 3D vista + center UrjaLogo) */}
      <div className="h-screen w-full pointer-events-none" />

      {/* Mobile 42vh Top Window Architectural Seam + [ FULL 3D ] Toggle */}
      <div className="sticky top-[42vh] z-30 flex items-center justify-between border-t border-b border-white/15 bg-[#070B14]/90 px-4 py-2 backdrop-blur-md lg:hidden">
        <span className="font-mono-tabular text-[9px] tracking-[0.2em] text-[#E2C074]">
          THE LIVING VALLEY · MONOGRAPH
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

      {/* Right 40% Desktop Editorial Column / Full-Width Mobile Story Column */}
      <div className="w-full px-3 py-8 sm:px-6 lg:ml-auto lg:mr-6 lg:w-[40%] lg:min-w-[390px] lg:max-w-[530px] lg:px-0 lg:py-14 xl:mr-10">
        <AadiChapter />

        {/* 26vh Scenic Vista Breathing Gap (River Bridge & Valley) */}
        <div className="h-[26vh] w-full pointer-events-none" />

        <VirasatChapter />

        {/* 26vh Scenic Vista Breathing Gap (Players' Tunnel Fly-Through) */}
        <div className="h-[26vh] w-full pointer-events-none" />

        <UdaanChapter />

        {/* 26vh Scenic Vista Breathing Gap (Cloud-Piercing Ascent to VIJAY) */}
        <div className="h-[26vh] w-full pointer-events-none" />

        <VijayChapter requestedTab={vijayRequestedTab} />

        {/* Bottom Flight Landing Buffer */}
        <div className="h-[18vh] w-full pointer-events-none" />
      </div>
    </div>
  );
};
