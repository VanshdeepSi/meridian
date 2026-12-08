import React from 'react';

interface MeridianLogoProps {
  variant?: 'wordmark' | 'stamp';
  className?: string;
}

export const MeridianLogo: React.FC<MeridianLogoProps> = ({
  variant = 'wordmark',
  className = '',
}) => {
  if (variant === 'stamp') {
    return (
      <svg
        viewBox="0 0 64 64"
        className={`h-7 w-7 ${className}`}
        fill="none"
        aria-hidden="true"
      >
        <circle cx="32" cy="32" r="26" stroke="#F59E0B" strokeWidth="1.5" strokeOpacity="0.88" />
        <ellipse cx="32" cy="32" rx="12" ry="26" stroke="#38BDF8" strokeWidth="1.3" strokeOpacity="0.8" />
        <line x1="6" y1="32" x2="58" y2="32" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
        <circle cx="32" cy="32" r="2.5" fill="#F59E0B" />
      </svg>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        viewBox="0 0 36 36"
        className="h-5 w-5 shrink-0"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="18" cy="18" r="15" stroke="#F59E0B" strokeWidth="1.35" strokeOpacity="0.92" />
        <ellipse cx="18" cy="18" rx="6.8" ry="15" stroke="#38BDF8" strokeWidth="1.2" strokeOpacity="0.82" />
        <circle cx="18" cy="18" r="1.8" fill="#F8F6F0" />
      </svg>
      <span className="font-ui text-[12px] font-semibold tracking-[0.26em] text-[#F8F6F0]">
        MERIDIAN
      </span>
    </div>
  );
};
