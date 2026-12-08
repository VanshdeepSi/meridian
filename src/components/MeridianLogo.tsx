import React from 'react';

interface MeridianLogoProps {
  variant?: 'hero' | 'compact' | 'stamp';
  className?: string;
}

export const MeridianLogo: React.FC<MeridianLogoProps> = ({
  variant = 'compact',
  className = '',
}) => {
  if (variant === 'hero') {
    return (
      <div
        className={`flex flex-col items-center gap-3 select-none ${className}`}
        aria-label="MERIDIAN — The Living Arena Crest"
      >
        <svg
          viewBox="0 0 120 120"
          className="h-24 w-24 drop-shadow-[0_14px_32px_rgba(0,0,0,0.65)] sm:h-28 sm:w-28"
          fill="none"
        >
          <circle cx="60" cy="60" r="46" stroke="#F59E0B" strokeWidth="1.6" strokeOpacity="0.92" />
          <ellipse
            cx="60"
            cy="60"
            rx="22"
            ry="46"
            stroke="#38BDF8"
            strokeWidth="1.4"
            strokeOpacity="0.82"
          />
          <ellipse
            cx="60"
            cy="60"
            rx="46"
            ry="18"
            stroke="#F59E0B"
            strokeWidth="1.1"
            strokeOpacity="0.45"
          />
          <line x1="60" y1="8" x2="60" y2="112" stroke="#F8FAFC" strokeWidth="1.2" strokeOpacity="0.55" />
          <polygon points="60,26 69,60 60,94 51,60" fill="#F59E0B" fillOpacity="0.95" />
          <polygon points="60,40 64,60 60,80 56,60" fill="#0B111E" />
          <circle cx="60" cy="60" r="3" fill="#38BDF8" />
        </svg>
        <div className="font-clash text-4xl font-bold tracking-[0.28em] text-[#F8F2E8] drop-shadow-[0_4px_20px_rgba(0,0,0,0.7)] sm:text-6xl">
          MERIDIAN
        </div>
      </div>
    );
  }

  if (variant === 'stamp') {
    return (
      <div className={`flex items-center gap-2 select-none ${className}`}>
        <svg viewBox="0 0 40 40" className="h-8 w-8 shrink-0" fill="none" aria-hidden="true">
          <circle cx="20" cy="20" r="16" stroke="#F59E0B" strokeWidth="1.6" />
          <ellipse cx="20" cy="20" rx="8" ry="16" stroke="#38BDF8" strokeWidth="1.2" />
          <polygon points="20,9 24,20 20,31 16,20" fill="#F59E0B" />
        </svg>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      <svg viewBox="0 0 40 40" className="h-7 w-7 shrink-0 sm:h-8 sm:w-8" fill="none" aria-hidden="true">
        <circle cx="20" cy="20" r="16" stroke="#F59E0B" strokeWidth="1.5" />
        <ellipse cx="20" cy="20" rx="7.5" ry="16" stroke="#38BDF8" strokeWidth="1.2" />
        <polygon points="20,8 23.5,20 20,32 16.5,20" fill="#F59E0B" />
      </svg>
      <span className="font-clash text-sm font-bold tracking-[0.22em] text-white sm:text-base">
        MERIDIAN
      </span>
    </div>
  );
};
