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
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string; // Número personal/registro
  whatsapp: string; // WhatsApp público para clientes
  businessName: string;
  bio: string;
  baseCity: string;
  workingZones: string[]; // Múltiples zonas donde trabaja
  categories: string[]; // Múltiples oficios
  profileImage?: string;
  gallery: string[]; // Hasta 6 imágenes
  address: string; // Opcional (taller/local)
  schedules: ScheduleBlock[];
  paymentMethods: PaymentMethod[];
  budgetPolicy: BudgetPolicy;
  issuesInvoice: boolean;
  service24h: boolean;
  instagram: string;
  facebook: string;
  // Negocio y administración
  visible: boolean;
  subscriptionStatus: SubscriptionStatus;
  tags: string[]; // ej: Destacado, Verificado, Promo Mes Gratis, Recomendado
  adminMessages: AdminMessage[];
  reviews: Review[];
  reviewKeyword?: string; // Palabra clave (solo letras y números) para habilitar reseñas
  capDocument?: CapDocument; // Certificado de Antecedentes Penales (CAP)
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

export type AppRoute =
  | { page: 'home' }
  | { page: 'about' }
  | { page: 'auth'; mode: 'register' | 'login' }
  | { page: 'onboarding'; step: 1 | 2 | 3 }
  | { page: 'profile'; professionalId: string }
  | { page: 'dashboard' }
  | { page: 'orders' }
  | { page: 'admin' };
