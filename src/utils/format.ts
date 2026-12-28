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
  if (!digits) return '';
  if (digits.startsWith('549')) return digits;
  if (digits.startsWith('54')) return digits;
  return `549${digits}`;
}

export function buildWhatsappUrl(phoneOrUrl: string, text?: string): string {
  const trimmed = (phoneOrUrl || '').trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  const clean = cleanPhoneForWa(trimmed);
  if (!clean) {
    return 'https://wa.link/u357il';
  }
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

export function getProRatingStats(pro: {
  reviews: Review[];
  reviewCount?: number;
  reviewSum?: number;
}): { avg: number; count: number } {
  if (pro.reviews.length > 0) {
    return {
      avg: getAverageRating(pro.reviews),
      count: Math.max(pro.reviewCount ?? 0, pro.reviews.length),
    };
  }
  const count = pro.reviewCount ?? 0;
  const sum = pro.reviewSum ?? 0;
  return {
    avg: count > 0 ? sum / count : 0,
    count,
  };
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

export function isPremiumVerified(pro: {
  verificationStatus: string;
  subscriptionStatus: string;
  hasCapDocument?: boolean;
  capDocument?: { dataUrl?: string };
}): boolean {
  return (
    pro.verificationStatus === 'Verificado' &&
    pro.subscriptionStatus === 'Al día' &&
    (Boolean(pro.hasCapDocument) || Boolean(pro.capDocument?.dataUrl))
  );
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const ALLOWED_CAP_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png', '.webp', '.doc', '.docx'];
const MAX_CAP_BYTES = 650 * 1024; // 650 KB para almacenamiento seguro en la nube (Firestore máx. 1 MB por doc)

export function readCapDocumentAsDataUrl(file: File): Promise<{
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl: string;
  uploadedAt: string;
}> {
  const lowerName = file.name.toLowerCase();
  const hasAllowedExt = ALLOWED_CAP_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const isImage = file.type.startsWith('image/');
  const isPdf = file.type === 'application/pdf' || lowerName.endsWith('.pdf');
  const isDoc =
    lowerName.endsWith('.doc') ||
    lowerName.endsWith('.docx') ||
    file.type.includes('wordprocessingml') ||
    file.type === 'application/msword';

  if (!hasAllowedExt && !isImage && !isPdf && !isDoc) {
    return Promise.reject(
      new Error('Formato no admitido. Subí un archivo PDF, JPG, PNG, WebP, DOC o DOCX.')
    );
  }

  if (!isImage && file.size > MAX_CAP_BYTES) {
    return Promise.reject(
      new Error('El archivo supera el máximo permitido de 650 KB para guardarlo en la nube. Probá comprimir el PDF o subir una foto clara.')
    );
  }

  if (isImage) {
    return readImageAsDataUrl(file, 1000).then((dataUrl) => {
      const approxBytes = Math.round((dataUrl.length * 3) / 4);
      if (approxBytes > 700 * 1024) {
        throw new Error('La imagen comprimida sigue siendo muy pesada. Probá con una foto más liviana.');
      }
      return {
        fileName: file.name,
        mimeType: 'image/jpeg',
        sizeBytes: approxBytes,
        dataUrl,
        uploadedAt: new Date().toISOString().slice(0, 10),
      };
    });
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer el documento.'));
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      resolve({
        fileName: file.name,
        mimeType: file.type || (isPdf ? 'application/pdf' : 'application/octet-stream'),
        sizeBytes: file.size,
        dataUrl,
        uploadedAt: new Date().toISOString().slice(0, 10),
      });
    };
    reader.readAsDataURL(file);
  });
}

export const FREE_TRIAL_DAYS = 30;

export const TRIAL_EXPIRED_MESSAGE =
  'Se cumplió tu mes de prueba gratis en COCO OFICIOS. Tu perfil pasó automáticamente a modo invisible en las búsquedas. Para volver a figurar visible en la página, enviá tu comprobante de pago por WhatsApp o por correo electrónico y apenas lo recibamos reactivaremos tu cuenta.';

export function getFreeTrialStatus(registeredAt: string): {
  daysElapsed: number;
  daysRemaining: number;
  isExpired: boolean;
  expiresAtIso: string;
} {
  const parts = (registeredAt || '').split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return {
      daysElapsed: 0,
      daysRemaining: FREE_TRIAL_DAYS,
      isExpired: false,
      expiresAtIso: '',
    };
  }
  const [y, m, d] = parts;
  const startUtc = Date.UTC(y, m - 1, d);
  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const msPerDay = 24 * 60 * 60 * 1000;
  const daysElapsed = Math.max(0, Math.floor((todayUtc - startUtc) / msPerDay));
  const daysRemaining = Math.max(0, FREE_TRIAL_DAYS - daysElapsed);
  const expiresDate = new Date(startUtc + FREE_TRIAL_DAYS * msPerDay);
  const expiresAtIso = expiresDate.toISOString().slice(0, 10);

  return {
    daysElapsed,
    daysRemaining,
    isExpired: daysRemaining === 0,
    expiresAtIso,
  };
}

export function buildTrialExpiredMailtoUrl(email: string, firstName: string): string {
  const subject = 'Se cumplió tu mes de prueba gratis en COCO OFICIOS';
  const body = `Hola ${firstName || ''},\n\n${TRIAL_EXPIRED_MESSAGE}\n\nWhatsApp de contacto: https://wa.link/u357il\nEmail: cocooficios.contacto@gmail.com\n\nSaludos,\nEquipo COCO OFICIOS`;
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

