import React from 'react';

interface UrjaLogoProps {
  variant?: 'hero' | 'compact' | 'stamp';
  className?: string;
}

export const UrjaLogo: React.FC<UrjaLogoProps> = ({ variant = 'compact', className = '' }) => {
  if (variant === 'hero') {
    return (
      <img
        src="/images/urja27-logo.png"
        alt="URJA '27 — Official Crest"
        draggable={false}
        className={`h-44 w-auto select-none object-contain drop-shadow-[0_12px_32px_rgba(0,0,0,0.55)] sm:h-56 md:h-64 ${className}`}
      />
    );
  }

  if (variant === 'stamp') {
    return (
      <img
        src="/images/urja27-logo.png"
        alt="URJA '27"
        draggable={false}
        className={`h-11 w-auto select-none object-contain ${className}`}
      />
    );
  }

  return (
    <img
      src="/images/urja27-logo.png"
      alt="URJA '27"
      draggable={false}
      className={`h-8 w-auto select-none object-contain sm:h-9 ${className}`}
    />
  );
};
