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
  Volume2,
  Palette,
  Snowflake,
  Car,
  Truck,
  KeyRound,
  Shield,
  ShieldCheck,
  Sparkles,
  Scissors,
  HeartPulse,
  GraduationCap,
  Briefcase,
  UtensilsCrossed,
  Shirt,
  PawPrint,
  Layers,
  Smartphone,
  Waves,
  Home,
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

function normalizeCategoryText(raw?: string): string {
  return (raw || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function suggestCategoryIconName(categoryName?: string): string {
  const name = normalizeCategoryText(categoryName);
  if (!name) return 'Wrench';

  if (/(albanil|construc|mamposter|revoq|obra|durlock|yeso|ceramica|porcelanat|pisos?)/.test(name))
    return 'BrickWall';
  if (/(techist|techo|impermeabiliz|zinguer|gotera)/.test(name)) return 'Home';
  if (/(plomer|sanitari|cano|caneria|agua|destapa|cloac|bomba|grifer)/.test(name))
    return 'Droplets';
  if (/(electric|tablero|ilum)/.test(name) && !/(sonido|audio|dj|evento|show)/.test(name))
    return 'Zap';
  if (/(sonido|audio|dj|music|show|amplific|parlante|iluminacion)/.test(name)) return 'Volume2';
  if (/(carpinter|madera|mueble|placard|abertura|ebani)/.test(name)) return 'Hammer';
  if (/(pintor|pintura|empapel|latex|barniz|laca)/.test(name)) return 'PaintRoller';
  if (/(gasist|gas|calefon|termotanque|estufa|calefac|caldera)/.test(name)) return 'Flame';
  if (/(refriger|aire|climatiz|heladera|freezer|split|frigo)/.test(name)) return 'Snowflake';
  if (/(pileta|piscina|natatori)/.test(name)) return 'Waves';
  if (/(jardin|parquiz|poda|cesped|paisaj|desmalez|huerta|verde)/.test(name)) return 'Trees';
  if (/(diseno|grafic|publicid|marketing|community|redes|branding|logo)/.test(name))
    return 'Palette';
  if (/(celular|telefono|movil|iphone|android)/.test(name)) return 'Smartphone';
  if (/(informatic|comput|pc|notebook|soporte|tecnic.*pc|sistemas|program|web|software)/.test(name))
    return 'Laptop';
  if (/(foto|video|film|audiovisual|camara|dron)/.test(name)) return 'Camera';
  if (/(mecanic|automot|auto|moto|taller|chapa|gomer|lubricent|alineac|freno)/.test(name))
    return 'Car';
  if (/(flete|mudanz|transport|envio|cadeter|logist|comisionist|remis|viaje)/.test(name))
    return 'Truck';
  if (/(cerrajer|llave|cerradura)/.test(name)) return 'KeyRound';
  if (/(herrer|soldad|porton|reja|metalurg|torner)/.test(name)) return 'Shield';
  if (/(segurid|alarma|monitoreo|vigilanc|cctv|camaras de seg)/.test(name)) return 'ShieldCheck';
  if (/(limpiez|desinfec|lavader|tapizad|fumig|control de plaga)/.test(name)) return 'Sparkles';
  if (/(peluquer|barber|estetic|bellez|maquill|unas|manicur|depilac|ceja|pestan)/.test(name))
    return 'Scissors';
  if (/(salud|enfermer|kinesi|nutric|podolog|masaj|cuidad|acompan|terap|psicol|medic)/.test(name))
    return 'HeartPulse';
  if (/(clase|educac|profes|apoyo|idioma|ingles|matem|tutor|capacit|curso)/.test(name))
    return 'GraduationCap';
  if (/(contab|contad|abogad|legal|gestor|administ|tramit|seguro|inmobil|escriban)/.test(name))
    return 'Briefcase';
  if (/(gastronom|catering|cocin|reposter|pastel|panader|vianda|mozo|chef|evento|parrill)/.test(name))
    return 'UtensilsCrossed';
  if (/(costur|modist|sastr|confecc|textil|bordad|arreglos de ropa)/.test(name)) return 'Shirt';
  if (/(veterin|mascot|perro|gato|canin|pasead)/.test(name)) return 'PawPrint';
  if (/(vidrier|vidrio|aluminio|cerramient|espejo|blindex)/.test(name)) return 'Layers';
  if (/(electrodom|lavarropa|secarropa|microonda|service|mantenim|reparac)/.test(name))
    return 'Gauge';

  return 'Wrench';
}

export function getCategoryIcon(iconName?: string, categoryName?: string): LucideIcon {
  const matchedName = categoryName ? suggestCategoryIconName(categoryName) : null;
  const effectiveKey = matchedName && matchedName !== 'Wrench' ? matchedName : iconName || 'Wrench';

  switch (effectiveKey) {
    case 'BrickWall':
      return BrickWall;
    case 'Home':
      return Home;
    case 'Droplets':
      return Droplets;
    case 'Zap':
      return Zap;
    case 'Volume2':
      return Volume2;
    case 'Hammer':
      return Hammer;
    case 'PaintRoller':
      return PaintRoller;
    case 'Flame':
      return Flame;
    case 'Snowflake':
      return Snowflake;
    case 'Waves':
      return Waves;
    case 'Trees':
      return Trees;
    case 'Palette':
      return Palette;
    case 'Smartphone':
      return Smartphone;
    case 'Laptop':
      return Laptop;
    case 'Camera':
      return Camera;
    case 'Car':
      return Car;
    case 'Truck':
      return Truck;
    case 'KeyRound':
      return KeyRound;
    case 'Shield':
      return Shield;
    case 'ShieldCheck':
      return ShieldCheck;
    case 'Sparkles':
      return Sparkles;
    case 'Scissors':
      return Scissors;
    case 'HeartPulse':
      return HeartPulse;
    case 'GraduationCap':
      return GraduationCap;
    case 'Briefcase':
      return Briefcase;
    case 'UtensilsCrossed':
      return UtensilsCrossed;
    case 'Shirt':
      return Shirt;
    case 'PawPrint':
      return PawPrint;
    case 'Layers':
      return Layers;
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

export const MAX_GALLERY_IMAGES = 2;
export const MAX_GALLERY_IMAGE_DATA_URL_LENGTH = 130000; // ~95 KB en bytes

/**
 * Lee una imagen seleccionada por el usuario (máx 5MB), y la optimiza a un Data URL
 * compacto para minimizar el consumo de lecturas/escrituras en la nube.
 */
export function readImageAsDataUrl(
  file: File,
  maxDimension = 960,
  quality = 0.8
): Promise<string> {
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
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Optimiza fotos de galería de trabajos para que pesen muy poco (ideal <= 95 KB).
 */
export async function readGalleryImageAsDataUrl(file: File): Promise<string> {
  const firstPass = await readImageAsDataUrl(file, 640, 0.62);
  if (firstPass.length <= MAX_GALLERY_IMAGE_DATA_URL_LENGTH) {
    return firstPass;
  }
  const secondPass = await readImageAsDataUrl(file, 480, 0.5);
  if (secondPass.length <= MAX_GALLERY_IMAGE_DATA_URL_LENGTH) {
    return secondPass;
  }
  throw new Error(
    'La imagen sigue siendo muy pesada para la galería. Probá subir una foto más simple o de menor resolución.'
  );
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

