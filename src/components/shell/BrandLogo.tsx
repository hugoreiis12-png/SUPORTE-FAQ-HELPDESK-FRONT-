import { useState } from 'react';

interface BrandLogoProps {
  sizeClass: string;
  fallbackTextClass: string;
}

export function BrandLogo({ sizeClass, fallbackTextClass }: BrandLogoProps) {
  const [failed, setFailed] = useState(false);

  if (!failed) {
    return (
      <img
        src="/comprover-logo.png"
        alt="Comprove"
        onError={() => setFailed(true)}
        className={`${sizeClass} shrink-0 rounded-full object-contain`}
      />
    );
  }

  return (
    <span
      className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-full bg-[#2D6A45] font-bold text-[#F9FAF5] ${fallbackTextClass}`}
    >
      C
    </span>
  );
}
