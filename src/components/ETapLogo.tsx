'use client';

import React from 'react';

interface ETapLogoProps {
  variant?: 'mark' | 'lockup' | 'emblem';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  className?: string;
}

export const ETapLogo: React.FC<ETapLogoProps> = ({
  variant = 'lockup',
  size = 'md',
  showTagline = false,
  className = '',
}) => {
  if (variant === 'emblem') {
    const sizeClasses = {
      xs: 'w-16',
      sm: 'w-24',
      md: 'w-32',
      lg: 'w-40',
    }[size];

    return (
      <div className={`inline-flex items-center justify-center select-none ${className}`}>
        <img
          src="/etap-logo.png"
          alt="eTap — Tap • Enjoy"
          className={`${sizeClasses} h-auto object-contain drop-shadow-[0_0_24px_rgba(0,229,255,0.28)]`}
          draggable={false}
        />
      </div>
    );
  }

  if (variant === 'mark') {
    const dim = {
      xs: 'w-5 h-5',
      sm: 'w-6 h-6',
      md: 'w-8 h-8',
      lg: 'w-10 h-10',
    }[size];

    return (
      <img
        src="/etap-mark.png"
        alt="eTap"
        className={`${dim} object-contain shrink-0 drop-shadow-[0_0_12px_rgba(0,229,255,0.4)] ${className}`}
        draggable={false}
      />
    );
  }

  const markSize = {
    xs: 'w-5 h-5',
    sm: 'w-7 h-7',
    md: 'w-8 h-8',
    lg: 'w-10 h-10',
  }[size];

  const textSize = {
    xs: 'text-sm',
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-2xl',
  }[size];

  return (
    <div className={`inline-flex items-center gap-2 select-none ${className}`}>
      <img
        src="/etap-mark.png"
        alt="eTap Logo"
        className={`${markSize} object-contain shrink-0 drop-shadow-[0_0_14px_rgba(0,229,255,0.45)]`}
        draggable={false}
      />
      <div className="flex flex-col leading-none">
        <div className={`${textSize} font-extrabold tracking-tight flex items-baseline`}>
          <span className="etap-gradient-text">e</span>
          <span className="text-white">Tap</span>
        </div>
        {showTagline && (
          <div className="flex items-center gap-1 mt-0.5 text-[8px] sm:text-[9px] font-semibold tracking-[0.2em] text-slate-300/70 uppercase">
            <span>Tap</span>
            <span className="w-1 h-1 rounded-full bg-cyan-400 inline-block" />
            <span>Enjoy</span>
          </div>
        )}
      </div>
    </div>
  );
};
