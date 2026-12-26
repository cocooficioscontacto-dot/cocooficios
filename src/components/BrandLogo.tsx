import { useState } from 'react';
import { Wrench } from 'lucide-react';
import { BRAND_LOGO_URL } from '../data/seedData';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function BrandLogo({ className = '', size = 'md' }: BrandLogoProps) {
  const [imgError, setImgError] = useState(false);

  const dims =
    size === 'sm'
      ? 'h-10 w-10'
      : size === 'lg'
        ? 'h-14 w-14'
        : 'h-12 w-12';

  const textSize =
    size === 'sm'
      ? 'text-base'
      : size === 'lg'
        ? 'text-2xl'
        : 'text-lg sm:text-xl';

  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 select-none ${className}`}>
      {!imgError ? (
        <span
          className={`relative ${dims} overflow-hidden rounded-lg bg-white ring-1 ring-slate-200/70 dark:ring-white/10 flex items-center justify-center shrink-0`}
        >
          <img
            src={BRAND_LOGO_URL}
            alt="Logo COCO-OFICIOS"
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
      <span
        className={`${textSize} font-extrabold tracking-tight text-[#2042a3] dark:text-white whitespace-nowrap leading-none`}
      >
        COCO-OFICIOS
      </span>
    </span>
  );
}
