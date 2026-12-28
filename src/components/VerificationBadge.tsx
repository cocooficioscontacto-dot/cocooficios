import { ShieldCheck } from 'lucide-react';

/**
 * Genera el contorno de sello dentado de 24 puntas inspirado en la insignia cargada,
 * coloreado con el azul royal de COCO-OFICIOS (#2042a3 / blue-400 en modo oscuro).
 */
function buildStarburstPath(points = 24, cx = 50, cy = 50, outerR = 47, innerR = 39): string {
  const step = Math.PI / points;
  const total = points * 2;
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < total; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = i * step - Math.PI / 2;
    pts.push({
      x: Number((cx + r * Math.cos(angle)).toFixed(2)),
      y: Number((cy + r * Math.sin(angle)).toFixed(2)),
    });
  }

  let d = '';
  for (let i = 0; i < total; i++) {
    const prev = pts[(i - 1 + total) % total];
    const curr = pts[i];
    const next = pts[(i + 1) % total];
    const sx = ((prev.x + curr.x) / 2).toFixed(2);
    const sy = ((prev.y + curr.y) / 2).toFixed(2);
    const ex = ((curr.x + next.x) / 2).toFixed(2);
    const ey = ((curr.y + next.y) / 2).toFixed(2);
    if (i === 0) {
      d += `M ${sx} ${sy}`;
    }
    d += ` Q ${curr.x} ${curr.y} ${ex} ${ey}`;
  }
  return `${d} Z`;
}

const STARBURST_PATH = buildStarburstPath(24, 50, 50, 47, 38.5);

export function VerifiedSealIcon({
  className = 'w-5 h-5',
  title = 'Perfil Verificado Premium (CAP aprobado)',
}: {
  className?: string;
  title?: string;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`shrink-0 text-[#2042a3] dark:text-blue-400 ${className}`}
      role="img"
      aria-label={title}
    >
      <title>{title}</title>
      <path d={STARBURST_PATH} fill="currentColor" />
      <path
        d="M 30 53 L 43.5 66.5 L 70.5 36.5"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="10.5"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

export function VerifiedPremiumBadge({
  size = 'sm',
  className = '',
}: {
  size?: 'sm' | 'md';
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-extrabold text-[#2042a3] dark:text-blue-400 ${
        size === 'md' ? 'text-sm' : 'text-xs'
      } ${className}`}
      title="Cuenta al día y Certificado de Antecedentes Penales (CAP) aprobado por COCO-OFICIOS"
    >
      <VerifiedSealIcon className={size === 'md' ? 'w-5 h-5' : 'w-4.5 h-4.5'} />
      <span>Verificado Premium</span>
    </span>
  );
}

export function StandardProfileBadge({
  size = 'sm',
  className = '',
}: {
  size?: 'sm' | 'md';
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 font-medium text-slate-500 dark:text-slate-400 ${
        size === 'md' ? 'text-xs' : 'text-[11px]'
      } ${className}`}
      title="Perfil activo sin verificación Premium por CAP"
    >
      <ShieldCheck className={size === 'md' ? 'w-4 h-4 opacity-70' : 'w-3.5 h-3.5 opacity-70'} />
      <span>Perfil estándar</span>
    </span>
  );
}
