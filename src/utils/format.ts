import {
  BrickWall,
  Droplets,
  Zap,
  Hammer,
  PaintRoller,
  Flame,
  Laptop,
  Camera,
  Trees,
  Gauge,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { DayKey, Review } from '../types';

export function formatARS(amount: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function cleanPhoneForWa(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '5493549412345';
  if (digits.startsWith('549')) return digits;
  if (digits.startsWith('54')) return digits;
  return `549${digits}`;
}

export function buildWhatsappUrl(phone: string, text?: string): string {
  const clean = cleanPhoneForWa(phone);
  const query = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${clean}${query}`;
}

export function formatWhatsappDisplay(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const digits = trimmed.replace(/\D/g, '');
  if (digits.startsWith('549') && digits.length === 13) {
    return `+54 9 ${digits.slice(3, 7)} ${digits.slice(7)}`;
  }
  if (digits.startsWith('54') && digits.length === 12) {
    return `+54 ${digits.slice(2, 6)} ${digits.slice(6)}`;
  }
  return trimmed;
}

export function getAverageRating(reviews: Review[]): number {
  if (!reviews.length) return 0;
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
  return sum / reviews.length;
}

export function getInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export function formatDaysShort(days: DayKey[]): string {
  const map: Record<DayKey, string> = {
    L: 'Lun',
    M: 'Mar',
    X: 'Mié',
    J: 'Jue',
    V: 'Vie',
    S: 'Sáb',
    D: 'Dom',
  };
  return days.map((d) => map[d]).join(', ');
}

export function getCategoryIcon(iconName?: string): LucideIcon {
  switch (iconName) {
    case 'BrickWall':
      return BrickWall;
    case 'Droplets':
      return Droplets;
    case 'Zap':
      return Zap;
    case 'Hammer':
      return Hammer;
    case 'PaintRoller':
      return PaintRoller;
    case 'Flame':
      return Flame;
    case 'Laptop':
      return Laptop;
    case 'Camera':
      return Camera;
    case 'Trees':
      return Trees;
    case 'Gauge':
      return Gauge;
    default:
      return Wrench;
  }
}

export function formatDateES(isoDate: string): string {
  const [y, m, d] = isoDate.split('-');
  if (!y || !m || !d) return isoDate;
  return `${d}/${m}/${y}`;
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// Solo letras (incluye ñ y tildes) y números; sin símbolos ni espacios.
export const REVIEW_KEYWORD_REGEX = /^[a-zA-ZñÑáéíóúÁÉÍÓÚüÜ0-9]+$/;

export function isValidReviewKeyword(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  return REVIEW_KEYWORD_REGEX.test(trimmed);
}

export function reviewKeywordMatches(stored: string | undefined, entered: string): boolean {
  const expected = (stored || '').trim();
  const candidate = entered.trim();
  if (!expected || !candidate) return false;
  if (!REVIEW_KEYWORD_REGEX.test(candidate)) return false;
  return expected.toLocaleLowerCase('es') === candidate.toLocaleLowerCase('es');
}

/**
 * Lee una imagen seleccionada por el usuario (máx 5MB), y la optimiza a un Data URL
 * compacto para poder guardarla de forma segura en localStorage sin superar la cuota.
 */
export function readImageAsDataUrl(file: File, maxDimension = 960): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('El archivo debe ser una imagen (JPG, PNG o WebP).'));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      reject(new Error('La imagen supera el máximo permitido de 5 MB.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const img = new Image();
      img.onerror = () => resolve(result);
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}
