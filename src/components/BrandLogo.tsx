import { useState } from 'react';
import { Wrench } from 'lucide-react';
import { BRAND_LOGO_URL } from '../data/seedData';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export function BrandLogo({
  className = '',
  size = 'md',
  showTagline = true,
}: BrandLogoProps) {
  const [imgError, setImgError] = useState(false);

  const dims =
    size === 'sm'
      ? 'h-11 w-11'
      : size === 'lg'
        ? 'h-16 w-16'
        : 'h-11 w-11 sm:h-[52px] sm:w-[52px]';

  const titleSize =
    size === 'sm'
      ? 'text-xl sm:text-[22px]'
      : size === 'lg'
        ? 'text-3xl sm:text-4xl'
        : 'text-[21px] sm:text-[27px]';

  const taglineSize =
    size === 'sm'
      ? 'text-[9.5px] sm:text-[10.5px]'
      : size === 'lg'
        ? 'text-xs sm:text-sm'
        : 'text-[9px] sm:text-[10.5px]';

  return (
    <span
      className={`inline-flex items-center gap-2.5 sm:gap-3 max-w-full select-none text-left ${className}`}
    >
      {!imgError ? (
        <span
          className={`relative ${dims} overflow-hidden rounded-lg bg-white ring-1 ring-slate-200/70 dark:ring-white/10 flex items-center justify-center shrink-0`}
        >
          <img
            src={BRAND_LOGO_URL}
            alt="Logo COCO OFICIOS"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-[155%] h-[155%] max-w-none object-cover object-[50%_40%] mix-blend-multiply"
          />
        </span>
      ) : (
        <span
          className={`${dims} rounded-lg bg-[#2042a3] text-white flex items-center justify-center shrink-0`}
        >
          <Wrench className="w-5 h-5" />
        </span>
      )}
      <span className="flex flex-col items-start min-w-0">
        <span
          className={`${titleSize} font-logo font-normal tracking-[0.04em] text-[#2042a3] dark:text-white whitespace-nowrap leading-[0.95]`}
        >
          COCO OFICIOS
        </span>
        {showTagline && (
          <span
            className={`${taglineSize} font-sans font-bold text-[#2042a3]/85 dark:text-slate-300 leading-tight mt-0.5 sm:whitespace-nowrap`}
          >
            Multi oficios y servicios a un click de distancia.
          </span>
        )}
      </span>
    </span>
  );
}
