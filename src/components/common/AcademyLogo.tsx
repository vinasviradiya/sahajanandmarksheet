import React, { useState } from 'react';
import { GraduationCap } from 'lucide-react';
import { ACADEMY_BRAND } from '../../lib/constants';

interface AcademyLogoProps {
  className?: string;
  imgClassName?: string;
  showText?: boolean;
  darkText?: boolean;
}

export const AcademyLogo: React.FC<AcademyLogoProps> = ({
  className = '',
  imgClassName = 'h-11 w-auto object-contain',
  showText = true,
  darkText = true,
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      {!imgError ? (
        <img
          src={ACADEMY_BRAND.logoPath}
          alt={ACADEMY_BRAND.name}
          className={imgClassName}
          onError={() => setImgError(true)}
        />
      ) : (
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-academy-navy text-white shadow-sm ring-2 ring-academy-green/30"
          title="Place official logo at public/assets/sahajanand-logo.webp"
        >
          <GraduationCap className="h-6 w-6 text-emerald-300" />
        </div>
      )}

      {showText && (
        <div className="leading-tight">
          <p
            className={`text-base font-extrabold tracking-tight sm:text-lg ${
              darkText ? 'text-academy-navy' : 'text-white'
            }`}
          >
            {ACADEMY_BRAND.name}
          </p>
          <p
            className={`text-[11px] font-semibold tracking-wide ${
              darkText ? 'text-academy-green' : 'text-emerald-300'
            }`}
          >
            {ACADEMY_BRAND.tagline}
          </p>
        </div>
      )}
    </div>
  );
};
