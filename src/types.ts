export type DayKey = 'L' | 'M' | 'X' | 'J' | 'V' | 'S' | 'D';

export interface ScheduleBlock {
  id: string;
  days: DayKey[];
  from: string;
  to: string;
}

export type PaymentMethod =
  | 'Efectivo'
  | 'Transferencia bancaria'
  | 'Billeteras virtuales (Mercado Pago / MODO)'
  | 'Tarjeta de crédito y débito';

export type BudgetPolicy =
  | 'Presupuesto sin cargo'
  | 'Visita con cargo, se descuenta en caso de concretar trabajo'
  | 'Visita con cargo'
  | 'A convenir';

export type SubscriptionStatus =
  | 'Mes gratis activo'
  | 'Al día'
  | 'Pendiente'
  | 'Pausada';

export interface Review {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  date: string;
  zone?: string;
}

export interface AdminMessage {
  id: string;
  text: string;
  date: string;
  read: boolean;
}

export interface CapDocument {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl: string;
  uploadedAt: string; // YYYY-MM-DD
}

export interface Professional {
  id: string;
  ownerUid?: string;
  email: string;
  password?: string;
  firstName: string;
  lastName: string;
  phone: string; // Número personal/registro (privado)
  whatsapp: string; // WhatsApp público para clientes
  whatsapp2?: string; // Segundo WhatsApp público opcional
  landlinePhone?: string; // Teléfono fijo público opcional (solo texto, sin link)
  businessName: string;
  ownerLabel?: string; // Nombre del titular/responsable mostrado como "de: ..."
  bio: string;
  baseCity: string;
  workingZones: string[]; // Múltiples zonas donde trabaja
  categories: string[]; // Múltiples oficios
  profileImage?: string;
  gallery: string[]; // Hasta 2 imágenes livianas (se cargan bajo demanda)
  address: string; // Opcional (taller/local)
  schedules: ScheduleBlock[];
  paymentMethods: PaymentMethod[];
  budgetPolicy: BudgetPolicy;
  issuesInvoice: boolean;
  service24h: boolean;
  instagram: string;
  facebook: string;
  website?: string; // Enlace a página web, Linktree, portfolio, etc.
  // Negocio y administración
  visible: boolean;
  subscriptionStatus: SubscriptionStatus;
  tags: string[]; // ej: Destacado, Verificado, Promo Mes Gratis, Recomendado
  adminMessages: AdminMessage[];
  reviews: Review[];
  reviewCount?: number;
  reviewSum?: number;
  reviewsLoaded?: boolean;
  galleryLoaded?: boolean;
  reviewKeyword?: string; // Palabra clave en claro (solo dueño y admin)
  reviewKeywordHash?: string; // Hash SHA-256 público para validar sin exponer la clave
  reviewKeywordEnabled?: boolean;
  capDocument?: CapDocument; // Certificado de Antecedentes Penales (CAP) - solo dueño y admin
  hasCapDocument?: boolean; // Indicador público sin exponer el archivo
  capUploadedAt?: string;
  capReviewNote?: string; // Motivo de rechazo o nota interna de revisión
  registeredAt: string;
  onboardingCompleted: boolean;
  alertsEnabled: boolean;
  verificationStatus: 'Verificado' | 'Pendiente' | 'Rechazado' | 'No iniciado';
}

export interface Category {
  id: string;
  name: string;
  description: string;
  iconName: string;
  imageUrl?: string;
}

export interface City {
  id: string;
  name: string;
  province: string;
}

export interface ServiceRequest {
  id: string;
  clientName: string;
  clientPhone: string;
  category: string;
  city: string;
  description: string;
  createdAt: string;
  takenByIds: string[]; // Máx 3 profesionales
}

export interface PartnerBusiness {
  id: string;
  name: string;
  rubro: string;
  city: string;
  address: string;
  phone: string;
}

export interface ZoneSuggestion {
  id: string;
  zoneName: string;
  province: string;
  suggestedBy: string;
  date: string;
}

export interface SubscriptionConfig {
  monthlyPrice: number;
  currency: string;
  cbu: string;
  alias: string;
  accountHolder: string;
  bankName: string;
  adminWhatsapp: string;
  dueWindowText: string;
}

export interface DeletedProfileRecord {
  id: string;
  originalProId: string;
  ownerUid: string;
  firstName: string;
  lastName: string;
  businessName: string;
  ownerLabel?: string;
  email: string;
  phone: string;
  whatsapp: string;
  categories: string[];
  workingZones: string[];
  registeredAt: string;
  deletedAt: string;
  deletedBy: 'admin' | 'professional';
  deletedByEmail?: string;
}

export type AppRoute =
  | { page: 'home' }
  | { page: 'about' }
  | { page: 'auth'; mode: 'register' | 'login' }
  | { page: 'onboarding'; step: 1 | 2 | 3 }
  | { page: 'profile'; professionalId: string }
  | { page: 'dashboard' }
  | { page: 'orders' }
  | { page: 'admin' };
