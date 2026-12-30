import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  deleteField,
  writeBatch,
  query,
  where,
  limit,
  orderBy,
  increment,
} from 'firebase/firestore';
import {
  AppRoute,
  CapDocument,
  Category,
  City,
  DeletedProfileRecord,
  PartnerBusiness,
  Professional,
  Review,
  ServiceRequest,
  SubscriptionConfig,
  SubscriptionStatus,
  ZoneSuggestion,
} from '../types';
import {
  DEFAULT_SUBSCRIPTION_CONFIG,
  INITIAL_CATEGORIES,
  INITIAL_CITIES,
  INITIAL_PARTNER_BUSINESSES,
  INITIAL_PROFESSIONALS,
  INITIAL_REQUESTS,
} from '../data/seedData';
import {
  generateId,
  MAX_GALLERY_IMAGES,
  suggestCategoryIconName,
} from '../utils/format';
import { hashReviewKeyword } from '../utils/hash';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isQuotaExceededError,
  OperationType,
  PRIMARY_ADMIN_EMAIL,
} from '../lib/firebase';

const THEME_STORAGE_KEY = 'coco_oficios_theme_v1';
const PUBLIC_CATALOG_CACHE_KEY = 'coco_public_catalog_cache_v2';
const GALLERY_CACHE_KEY = 'coco_gallery_cache_v1';
const REVIEWS_CACHE_KEY = 'coco_reviews_cache_v1';

const STATIC_CATALOG_TTL_MS = 24 * 60 * 60 * 1000; // 24 horas (categorías, ciudades, comercios, suscripción)
const PROFESSIONALS_CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 horas (seguridad ante cambios externos)
const GALLERY_CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 horas
const REVIEWS_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutos
const MAX_CACHED_GALLERIES = 10;
const MAX_CACHED_REVIEWS = 20;

interface PublicCatalogCache {
  version: number;
  savedAt: number;
  staticSavedAt: number;
  prosSavedAt: number;
  seeded: boolean;
  categories: Category[];
  cities: City[];
  partnerBusinesses: PartnerBusiness[];
  subscriptionConfig: SubscriptionConfig;
  professionals: Professional[];
}

interface GalleryCacheEntry {
  images: string[];
  savedAt: number;
}

interface ReviewsCacheEntry {
  reviews: Review[];
  savedAt: number;
}

function readPublicCatalogCache(): PublicCatalogCache | null {
  try {
    const raw = localStorage.getItem(PUBLIC_CATALOG_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PublicCatalogCache>;
    if (!parsed || typeof parsed.savedAt !== 'number') return null;
    return {
      version: typeof parsed.version === 'number' ? parsed.version : 0,
      savedAt: parsed.savedAt,
      staticSavedAt: typeof parsed.staticSavedAt === 'number' ? parsed.staticSavedAt : parsed.savedAt,
      prosSavedAt: typeof parsed.prosSavedAt === 'number' ? parsed.prosSavedAt : parsed.savedAt,
      seeded: Boolean(parsed.seeded),
      categories: Array.isArray(parsed.categories) ? parsed.categories : [],
      cities: Array.isArray(parsed.cities) ? parsed.cities : [],
      partnerBusinesses: Array.isArray(parsed.partnerBusinesses) ? parsed.partnerBusinesses : [],
      subscriptionConfig: parsed.subscriptionConfig || DEFAULT_SUBSCRIPTION_CONFIG,
      professionals: Array.isArray(parsed.professionals) ? parsed.professionals : [],
    };
  } catch {
    return null;
  }
}

function stripPrivateProFields(pro: Professional): Professional {
  return {
    ...pro,
    email: '',
    phone: '',
    gallery: [],
    galleryLoaded: false,
    adminMessages: [],
    reviewKeyword: undefined,
    capDocument: undefined,
    capReviewNote: undefined,
  };
}

function writePublicCatalogCache(
  payload: Omit<PublicCatalogCache, 'savedAt' | 'staticSavedAt' | 'prosSavedAt'> & {
    staticSavedAt?: number;
    prosSavedAt?: number;
  }
): void {
  try {
    const now = Date.now();
    const entry: PublicCatalogCache = {
      version: payload.version,
      savedAt: now,
      staticSavedAt: payload.staticSavedAt ?? now,
      prosSavedAt: payload.prosSavedAt ?? now,
      seeded: payload.seeded,
      categories: payload.categories,
      cities: payload.cities,
      partnerBusinesses: payload.partnerBusinesses,
      subscriptionConfig: payload.subscriptionConfig,
      professionals: payload.professionals.filter((p) => p.visible).map(stripPrivateProFields),
    };
    localStorage.setItem(PUBLIC_CATALOG_CACHE_KEY, JSON.stringify(entry));
  } catch {
    // ignore storage quota errors when images are large
  }
}

function clearPublicCatalogCache(): void {
  try {
    localStorage.removeItem(PUBLIC_CATALOG_CACHE_KEY);
  } catch {
    // ignore
  }
}

function readGalleryCacheMap(): Record<string, GalleryCacheEntry> {
  try {
    const raw = localStorage.getItem(GALLERY_CACHE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, GalleryCacheEntry>;
  } catch {
    return {};
  }
}

function readCachedGallery(proId: string): string[] | null {
  const entry = readGalleryCacheMap()[proId];
  if (!entry || !Array.isArray(entry.images)) return null;
  if (Date.now() - entry.savedAt >= GALLERY_CACHE_TTL_MS) return null;
  return entry.images;
}

function writeCachedGallery(proId: string, images: string[]): void {
  try {
    const map = readGalleryCacheMap();
    map[proId] = { images, savedAt: Date.now() };
    const entries = Object.entries(map)
      .sort((a, b) => b[1].savedAt - a[1].savedAt)
      .slice(0, MAX_CACHED_GALLERIES);
    localStorage.setItem(GALLERY_CACHE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // ignore storage quota errors
  }
}

function readReviewsCacheMap(): Record<string, ReviewsCacheEntry> {
  try {
    const raw = localStorage.getItem(REVIEWS_CACHE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, ReviewsCacheEntry>;
  } catch {
    return {};
  }
}

function readCachedReviews(proId: string): Review[] | null {
  const entry = readReviewsCacheMap()[proId];
  if (!entry || !Array.isArray(entry.reviews)) return null;
  if (Date.now() - entry.savedAt >= REVIEWS_CACHE_TTL_MS) return null;
  return entry.reviews;
}

function writeCachedReviews(proId: string, reviews: Review[]): void {
  try {
    const map = readReviewsCacheMap();
    map[proId] = { reviews: reviews.slice(0, 50), savedAt: Date.now() };
    const entries = Object.entries(map)
      .sort((a, b) => b[1].savedAt - a[1].savedAt)
      .slice(0, MAX_CACHED_REVIEWS);
    localStorage.setItem(REVIEWS_CACHE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // ignore storage quota errors
  }
}

function removeCachedReviews(proId: string): void {
  try {
    const map = readReviewsCacheMap();
    delete map[proId];
    localStorage.setItem(REVIEWS_CACHE_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

function sortCategoriesAlpha(list: Category[]): Category[] {
  return [...list].sort((a, b) =>
    a.name.localeCompare(b.name, 'es', { sensitivity: 'base' })
  );
}

function buildPublicProDoc(pro: Professional, ownerUid: string): Record<string, unknown> {
  const docData: Record<string, unknown> = {
    ownerUid,
    firstName: (pro.firstName || '').slice(0, 60),
    lastName: (pro.lastName || '').slice(0, 60),
    whatsapp: (pro.whatsapp || '').slice(0, 40),
    whatsapp2: (pro.whatsapp2 || '').slice(0, 40),
    landlinePhone: (pro.landlinePhone || '').slice(0, 40),
    businessName: (pro.businessName || '').slice(0, 120),
    ownerLabel: (pro.ownerLabel || '').slice(0, 100),
    bio: (pro.bio || '').slice(0, 1200),
    baseCity: (pro.baseCity || '').slice(0, 80),
    workingZones: (pro.workingZones || []).slice(0, 30),
    categories: (pro.categories || []).slice(0, 15),
    gallery: [],
    address: (pro.address || '').slice(0, 200),
    schedules: (pro.schedules || []).slice(0, 10),
    paymentMethods: (pro.paymentMethods || []).slice(0, 10),
    budgetPolicy: (pro.budgetPolicy || 'Presupuesto sin cargo').slice(0, 100),
    issuesInvoice: Boolean(pro.issuesInvoice),
    service24h: Boolean(pro.service24h),
    instagram: (pro.instagram || '').slice(0, 120),
    facebook: (pro.facebook || '').slice(0, 120),
    website: (pro.website || '').slice(0, 300),
    visible: Boolean(pro.visible),
    subscriptionStatus: pro.subscriptionStatus || 'Mes gratis activo',
    tags: (pro.tags || []).slice(0, 15),
    reviewKeywordEnabled: Boolean(pro.reviewKeywordEnabled || pro.reviewKeywordHash),
    hasCapDocument: Boolean(pro.hasCapDocument || pro.capDocument?.dataUrl),
    registeredAt: (pro.registeredAt || new Date().toISOString().slice(0, 10)).slice(0, 20),
    onboardingCompleted: Boolean(pro.onboardingCompleted),
    alertsEnabled: Boolean(pro.alertsEnabled),
    verificationStatus: pro.verificationStatus || 'Pendiente',
    reviewCount: typeof pro.reviewCount === 'number' ? pro.reviewCount : (pro.reviews?.length ?? 0),
    reviewSum:
      typeof pro.reviewSum === 'number'
        ? pro.reviewSum
        : (pro.reviews || []).reduce((acc, r) => acc + r.rating, 0),
  };
  if (pro.profileImage && pro.profileImage.length <= 250000) {
    docData.profileImage = pro.profileImage;
  }
  if (pro.reviewKeywordHash) {
    docData.reviewKeywordHash = pro.reviewKeywordHash.slice(0, 64);
  }
  if (pro.capUploadedAt || pro.capDocument?.uploadedAt) {
    docData.capUploadedAt = (pro.capUploadedAt || pro.capDocument?.uploadedAt || '').slice(0, 20);
  }
  return docData;
}

function buildPrivateAccountDoc(pro: Professional, ownerUid: string): Record<string, unknown> {
  const docData: Record<string, unknown> = {
    ownerUid,
    email: (pro.email || '').slice(0, 160),
    phone: (pro.phone || '').slice(0, 40),
    adminMessages: (pro.adminMessages || []).slice(0, 50),
  };
  if (pro.reviewKeyword) {
    docData.reviewKeyword = pro.reviewKeyword.slice(0, 40);
  }
  if (pro.capReviewNote) {
    docData.capReviewNote = pro.capReviewNote.slice(0, 500);
  }
  return docData;
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface AppContextValue {
  route: AppRoute;
  navigate: (next: AppRoute) => void;
  goHomeAndFilter: (category?: string, city?: string) => void;
  searchCategory: string;
  setSearchCategory: (val: string) => void;
  searchCity: string;
  setSearchCity: (val: string) => void;
  shouldScrollToResults: boolean;
  clearScrollFlag: () => void;

  // Estado de carga y Firebase Auth
  isLoadingData: boolean;
  isSeeding: boolean;
  isDatabaseSeeded: boolean;
  isQuotaExceeded: boolean;
  authReady: boolean;
  authUser: User | null;

  // Datos persistidos en Cloud Firestore
  professionals: Professional[];
  categories: Category[];
  cities: City[];
  requests: ServiceRequest[];
  partnerBusinesses: PartnerBusiness[];
  subscriptionConfig: SubscriptionConfig;
  zoneSuggestions: ZoneSuggestion[];
  deletedProfiles: DeletedProfileRecord[];

  // Sesión profesional
  currentProfessional: Professional | null;
  isAdminAuthenticated: boolean;
  loginWithGoogle: (target?: 'professional' | 'admin') => Promise<void>;
  logoutProfessional: () => Promise<void>;
  updateProfessional: (id: string, patch: Partial<Professional>) => Promise<void>;
  uploadCapDocument: (id: string, cap: CapDocument) => Promise<void>;
  deleteCapDocument: (id: string) => Promise<void>;
  loadCapDocument: (id: string) => Promise<CapDocument | null>;
  loadProfessionalReviews: (id: string) => Promise<void>;
  loadProfessionalGallery: (id: string) => Promise<void>;
  deleteProfessionalAccount: (id: string, options?: { byAdmin?: boolean }) => Promise<void>;
  removeDeletedProfileRecord: (recordId: string) => Promise<void>;

  // Reseñas
  addReview: (professionalId: string, review: Omit<Review, 'id' | 'date'>) => Promise<void>;

  // Pedidos en zona
  addServiceRequest: (req: Omit<ServiceRequest, 'id' | 'createdAt' | 'takenByIds'>) => Promise<void>;
  takeServiceRequest: (requestId: string, professionalId: string) => Promise<void>;

  // Sugerencias de zona
  suggestZone: (zoneName: string, province: string, suggestedBy?: string) => Promise<void>;

  // Tema claro / oscuro (preferencia visual local)
  darkMode: boolean;
  toggleDarkMode: () => void;

  // Acciones Admin
  logoutAdmin: () => Promise<void>;
  seedInitialDataToCloud: () => Promise<void>;
  toggleProfessionalVisibility: (id: string) => Promise<void>;
  setProfessionalSubscriptionStatus: (id: string, status: SubscriptionStatus) => Promise<void>;
  toggleProfessionalTag: (id: string, tag: string) => Promise<void>;
  renameProfessionalTag: (id: string, oldTag: string, newTag: string) => Promise<void>;
  sendAdminMessage: (id: string, text: string) => Promise<void>;
  markAdminMessagesRead: (id: string) => Promise<void>;
  approvePremiumVerification: (id: string) => Promise<void>;
  rejectPremiumVerification: (id: string, reason?: string) => Promise<void>;
  revokePremiumVerification: (id: string) => Promise<void>;

  addCategory: (name: string, description: string, iconName?: string) => Promise<void>;
  updateCategory: (id: string, name: string, description: string, iconName?: string) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;

  addCity: (name: string, province: string) => Promise<void>;
  updateCity: (id: string, name: string, province: string) => Promise<void>;
  deleteCity: (id: string) => Promise<void>;

  addPartnerBusiness: (data: Omit<PartnerBusiness, 'id'>) => Promise<void>;
  updatePartnerBusiness: (id: string, data: Omit<PartnerBusiness, 'id'>) => Promise<void>;
  deletePartnerBusiness: (id: string) => Promise<void>;

  updateSubscriptionConfig: (patch: Partial<SubscriptionConfig>) => Promise<void>;

  // Modales legales / globales
  legalModal: 'terms' | 'privacy' | 'suggest-zone' | null;
  setLegalModal: (modal: 'terms' | 'privacy' | 'suggest-zone' | null) => void;

  // Toasts
  toasts: ToastItem[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const ADMIN_HASH_ROUTE = '#/panel-coco-admin';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' && window.location.hash === ADMIN_HASH_ROUTE
      ? { page: 'admin' }
      : { page: 'home' }
  );
  const [searchCategory, setSearchCategory] = useState('');
  const [searchCity, setSearchCity] = useState('');
  const [shouldScrollToResults, setShouldScrollToResults] = useState(false);

  const initialCacheRef = useRef<PublicCatalogCache | null>(readPublicCatalogCache());
  const catalogVersionRef = useRef<number>(initialCacheRef.current?.version ?? 0);
  const publicCatalogInFlightRef = useRef<Promise<void> | null>(null);
  const adminLoadInFlightRef = useRef<Promise<Professional[]> | null>(null);
  const adminLoadedUidRef = useRef<string | null>(null);
  const quotaToastShownRef = useRef(false);
  const hasCloudDataRef = useRef(false);

  const [isLoadingData, setIsLoadingData] = useState(() => !initialCacheRef.current);
  const [isSeeding, setIsSeeding] = useState(false);
  const [isDatabaseSeeded, setIsDatabaseSeeded] = useState(() =>
    initialCacheRef.current ? initialCacheRef.current.seeded : true
  );
  const [isQuotaExceeded, setIsQuotaExceeded] = useState(false);

  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);

  const [professionals, setProfessionals] = useState<Professional[]>(
    () => initialCacheRef.current?.professionals ?? []
  );
  const [categories, setCategories] = useState<Category[]>(() =>
    initialCacheRef.current?.categories?.length
      ? sortCategoriesAlpha(initialCacheRef.current.categories)
      : sortCategoriesAlpha(INITIAL_CATEGORIES)
  );
  const [cities, setCities] = useState<City[]>(() =>
    initialCacheRef.current?.cities?.length ? initialCacheRef.current.cities : INITIAL_CITIES
  );
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [partnerBusinesses, setPartnerBusinesses] = useState<PartnerBusiness[]>(() =>
    initialCacheRef.current?.partnerBusinesses?.length
      ? initialCacheRef.current.partnerBusinesses
      : INITIAL_PARTNER_BUSINESSES
  );
  const [subscriptionConfig, setSubscriptionConfig] = useState<SubscriptionConfig>(
    () => initialCacheRef.current?.subscriptionConfig ?? DEFAULT_SUBSCRIPTION_CONFIG
  );
  const [zoneSuggestions, setZoneSuggestions] = useState<ZoneSuggestion[]>([]);
  const [deletedProfiles, setDeletedProfiles] = useState<DeletedProfileRecord[]>([]);

  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(THEME_STORAGE_KEY);
      return raw ? JSON.parse(raw) === true : false;
    } catch {
      return false;
    }
  });

  const [legalModal, setLegalModal] = useState<'terms' | 'privacy' | 'suggest-zone' | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(darkMode));
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  const showToast = useCallback(
    (message: string, type: 'success' | 'error' | 'info' = 'success') => {
      const id = generateId('toast');
      setToasts((prev) => [...prev, { id, message, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3800);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const syncFromHash = () => {
      if (window.location.hash === ADMIN_HASH_ROUTE) {
        setRoute({ page: 'admin' });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const navigate = useCallback((next: AppRoute) => {
    if (next.page === 'admin') {
      if (window.location.hash !== ADMIN_HASH_ROUTE) {
        window.history.replaceState(null, '', ADMIN_HASH_ROUTE);
      }
    } else if (window.location.hash === ADMIN_HASH_ROUTE) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goHomeAndFilter = useCallback((category?: string, city?: string) => {
    if (category !== undefined) setSearchCategory(category);
    if (city !== undefined) setSearchCity(city);
    setRoute({ page: 'home' });
    setShouldScrollToResults(true);
  }, []);

  const clearScrollFlag = useCallback(() => {
    setShouldScrollToResults(false);
  }, []);

  const notifyQuotaExceeded = useCallback(() => {
    setIsQuotaExceeded(true);
    if (quotaToastShownRef.current) return;
    quotaToastShownRef.current = true;
    showToast(
      'Tus datos están seguros en la nube. Se alcanzó el límite diario gratuito de lecturas; se muestran datos temporales hasta el reinicio diario.',
      'info'
    );
  }, [showToast]);

  const bumpCatalogVersion = useCallback(async () => {
    try {
      await setDoc(
        doc(db, 'meta', 'catalogVersion'),
        { version: increment(1), updatedAt: new Date().toISOString() },
        { merge: true }
      );
      catalogVersionRef.current += 1;
    } catch {
      // No interrumpir la acción principal si falla el incremento de versión
    }
  }, []);

  // ── Carga pública inicial con verificación de versión (1 lectura liviana) ──
  const loadPublicCatalog = useCallback(
    async (options?: { force?: boolean }) => {
      if (publicCatalogInFlightRef.current) {
        return publicCatalogInFlightRef.current;
      }

      const cached = readPublicCatalogCache();
      if (!cached) {
        setIsLoadingData(true);
      }

      const task = (async () => {
        try {
          const now = Date.now();
          let remoteVersion = cached?.version ?? 0;
          let versionChanged = false;

          if (!options?.force) {
            try {
              const versionSnap = await getDoc(doc(db, 'meta', 'catalogVersion'));
              if (versionSnap.exists()) {
                const v = versionSnap.data()?.version;
                if (typeof v === 'number' && Number.isFinite(v)) {
                  remoteVersion = v;
                  versionChanged = !cached || remoteVersion !== cached.version;
                }
              }
            } catch (verErr) {
              if (isQuotaExceededError(verErr)) {
                console.warn('Cuota diaria de lecturas alcanzada al verificar versión; usando caché local.');
                notifyQuotaExceeded();
                return;
              }
            }
          } else {
            versionChanged = true;
          }

          const staticExpired = !cached || now - cached.staticSavedAt >= STATIC_CATALOG_TTL_MS;
          const prosExpired = !cached || now - cached.prosSavedAt >= PROFESSIONALS_CACHE_TTL_MS;

          const needStatic = Boolean(options?.force) || versionChanged || staticExpired;
          const needPros = Boolean(options?.force) || versionChanged || prosExpired;

          // Si el número de versión no cambió y los TTLs siguen vigentes: 0 lecturas de colecciones
          if (!needStatic && !needPros && cached) {
            catalogVersionRef.current = cached.version;
            hasCloudDataRef.current = true;
            setIsQuotaExceeded(false);
            return;
          }

          const [catSnap, citySnap, bizSnap, subSnap, proSnap] = await Promise.all([
            needStatic ? getDocs(query(collection(db, 'categories'), limit(100))) : Promise.resolve(null),
            needStatic ? getDocs(query(collection(db, 'cities'), limit(150))) : Promise.resolve(null),
            needStatic ? getDocs(query(collection(db, 'partnerBusinesses'), limit(100))) : Promise.resolve(null),
            needStatic ? getDoc(doc(db, 'settings', 'subscription')) : Promise.resolve(null),
            needPros
              ? getDocs(query(collection(db, 'professionals'), where('visible', '==', true), limit(100)))
              : Promise.resolve(null),
          ]);

          const nextCategories = catSnap
            ? !catSnap.empty
              ? sortCategoriesAlpha(
                  catSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) }))
                )
              : null
            : cached?.categories ?? null;

          const nextCities = citySnap
            ? !citySnap.empty
              ? citySnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<City, 'id'>) }))
              : null
            : cached?.cities ?? null;

          const nextBusinesses = bizSnap
            ? !bizSnap.empty
              ? bizSnap.docs.map((d) => ({
                  id: d.id,
                  ...(d.data() as Omit<PartnerBusiness, 'id'>),
                }))
              : null
            : cached?.partnerBusinesses ?? null;

          const nextSubConfig = subSnap
            ? subSnap.exists()
              ? (subSnap.data() as SubscriptionConfig)
              : DEFAULT_SUBSCRIPTION_CONFIG
            : cached?.subscriptionConfig ?? DEFAULT_SUBSCRIPTION_CONFIG;

          const nextProfessionals: Professional[] = proSnap
            ? !proSnap.empty
              ? proSnap.docs.map((d) => {
                  const data = d.data();
                  return {
                    id: d.id,
                    ownerUid: data.ownerUid || '',
                    email: '',
                    firstName: data.firstName || '',
                    lastName: data.lastName || '',
                    phone: '',
                    whatsapp: data.whatsapp || '',
                    whatsapp2: data.whatsapp2 || '',
                    landlinePhone: data.landlinePhone || '',
                    businessName: data.businessName || '',
                    ownerLabel: data.ownerLabel || '',
                    bio: data.bio || '',
                    baseCity: data.baseCity || '',
                    workingZones: Array.isArray(data.workingZones) ? data.workingZones : [],
                    categories: Array.isArray(data.categories) ? data.categories : [],
                    profileImage: data.profileImage,
                    gallery: Array.isArray(data.gallery) ? data.gallery : [],
                    address: data.address || '',
                    schedules: Array.isArray(data.schedules) ? data.schedules : [],
                    paymentMethods: Array.isArray(data.paymentMethods) ? data.paymentMethods : [],
                    budgetPolicy: data.budgetPolicy || 'Presupuesto sin cargo',
                    issuesInvoice: Boolean(data.issuesInvoice),
                    service24h: Boolean(data.service24h),
                    instagram: data.instagram || '',
                    facebook: data.facebook || '',
                    website: data.website || '',
                    visible: Boolean(data.visible),
                    subscriptionStatus: data.subscriptionStatus || 'Mes gratis activo',
                    tags: Array.isArray(data.tags) ? data.tags : [],
                    adminMessages: [],
                    reviews: [],
                    reviewCount: typeof data.reviewCount === 'number' ? data.reviewCount : 0,
                    reviewSum: typeof data.reviewSum === 'number' ? data.reviewSum : 0,
                    reviewsLoaded: false,
                    galleryLoaded: false,
                    reviewKeywordHash: data.reviewKeywordHash || '',
                    reviewKeywordEnabled: Boolean(data.reviewKeywordEnabled),
                    hasCapDocument: Boolean(data.hasCapDocument),
                    capUploadedAt: data.capUploadedAt,
                    registeredAt: data.registeredAt || '',
                    onboardingCompleted: Boolean(data.onboardingCompleted),
                    alertsEnabled: Boolean(data.alertsEnabled),
                    verificationStatus: data.verificationStatus || 'Pendiente',
                  };
                })
              : []
            : cached?.professionals ?? [];

          const hasAnyData =
            Boolean(nextCategories && nextCategories.length > 0) ||
            Boolean(nextCities && nextCities.length > 0) ||
            Boolean(nextBusinesses && nextBusinesses.length > 0) ||
            nextProfessionals.length > 0;

          let seeded = hasAnyData;
          if (!hasAnyData) {
            const seedSnap = await getDoc(doc(db, 'meta', 'seedStatus'));
            seeded = seedSnap.exists() && Boolean(seedSnap.data()?.seeded);
          }

          const finalCategories = nextCategories ?? (!seeded ? sortCategoriesAlpha(INITIAL_CATEGORIES) : []);
          const finalCities = nextCities ?? (!seeded ? INITIAL_CITIES : []);
          const finalBusinesses = nextBusinesses ?? (!seeded ? INITIAL_PARTNER_BUSINESSES : []);

          catalogVersionRef.current = remoteVersion;
          hasCloudDataRef.current = true;
          setIsDatabaseSeeded(seeded);
          setIsQuotaExceeded(false);
          setCategories(finalCategories);
          setCities(finalCities);
          setPartnerBusinesses(finalBusinesses);
          setSubscriptionConfig(nextSubConfig);
          setProfessionals(nextProfessionals);

          writePublicCatalogCache({
            version: remoteVersion,
            seeded,
            categories: finalCategories,
            cities: finalCities,
            partnerBusinesses: finalBusinesses,
            subscriptionConfig: nextSubConfig,
            professionals: nextProfessionals,
            staticSavedAt: needStatic ? now : cached?.staticSavedAt ?? now,
            prosSavedAt: needPros ? now : cached?.prosSavedAt ?? now,
          });
        } catch (error) {
          if (isQuotaExceededError(error)) {
            console.warn('Cuota diaria de lecturas de Firestore alcanzada; usando datos en caché.');
            notifyQuotaExceeded();
          } else {
            console.error('Error cargando catálogo público:', error);
          }
        } finally {
          setIsLoadingData(false);
          publicCatalogInFlightRef.current = null;
        }
      })();

      publicCatalogInFlightRef.current = task;
      return task;
    },
    [notifyQuotaExceeded]
  );

  useEffect(() => {
    void loadPublicCatalog();
  }, [loadPublicCatalog]);

  useEffect(() => {
    if (!hasCloudDataRef.current) return;
    writePublicCatalogCache({
      version: catalogVersionRef.current,
      seeded: isDatabaseSeeded,
      categories,
      cities,
      partnerBusinesses,
      subscriptionConfig,
      professionals,
    });
  }, [isDatabaseSeeded, categories, cities, partnerBusinesses, subscriptionConfig, professionals]);

  // ── Carga de datos privados del usuario / admin ────────────────────────
  const loadAdminData = useCallback(async (): Promise<Professional[]> => {
    if (adminLoadInFlightRef.current) {
      return adminLoadInFlightRef.current;
    }

    const task = (async (): Promise<Professional[]> => {
      try {
        const [allProsSnap, reqSnap, sugSnap, delSnap] = await Promise.all([
          getDocs(query(collection(db, 'professionals'), limit(200))),
          getDocs(query(collection(db, 'serviceRequests'), limit(100))),
          getDocs(query(collection(db, 'zoneSuggestions'), limit(100))),
          getDocs(query(collection(db, 'deletedProfiles'), limit(200))).catch(() => null),
        ]);

      const prosWithPrivate = await Promise.all(
        allProsSnap.docs.map(async (d) => {
          const data = d.data();
          let privateData: Record<string, unknown> = {};
          try {
            const pSnap = await getDoc(doc(db, 'professionals', d.id, 'private', 'account'));
            if (pSnap.exists()) privateData = pSnap.data();
          } catch {
            // private account optional for legacy/partial records
          }
          return {
            id: d.id,
            ownerUid: data.ownerUid || '',
            email: (privateData.email as string) || '',
            firstName: data.firstName || '',
            lastName: data.lastName || '',
            phone: (privateData.phone as string) || '',
            whatsapp: data.whatsapp || '',
            whatsapp2: data.whatsapp2 || '',
            landlinePhone: data.landlinePhone || '',
            businessName: data.businessName || '',
            ownerLabel: data.ownerLabel || '',
            bio: data.bio || '',
            baseCity: data.baseCity || '',
            workingZones: Array.isArray(data.workingZones) ? data.workingZones : [],
            categories: Array.isArray(data.categories) ? data.categories : [],
            profileImage: data.profileImage,
            gallery: Array.isArray(data.gallery) ? data.gallery : [],
            address: data.address || '',
            schedules: Array.isArray(data.schedules) ? data.schedules : [],
            paymentMethods: Array.isArray(data.paymentMethods) ? data.paymentMethods : [],
            budgetPolicy: data.budgetPolicy || 'Presupuesto sin cargo',
            issuesInvoice: Boolean(data.issuesInvoice),
            service24h: Boolean(data.service24h),
            instagram: data.instagram || '',
            facebook: data.facebook || '',
            website: data.website || '',
            visible: Boolean(data.visible),
            subscriptionStatus: data.subscriptionStatus || 'Mes gratis activo',
            tags: Array.isArray(data.tags) ? data.tags : [],
            adminMessages: Array.isArray(privateData.adminMessages)
              ? (privateData.adminMessages as Professional['adminMessages'])
              : [],
            reviews: [],
            reviewCount: typeof data.reviewCount === 'number' ? data.reviewCount : 0,
            reviewSum: typeof data.reviewSum === 'number' ? data.reviewSum : 0,
            reviewsLoaded: false,
            galleryLoaded: false,
            reviewKeyword: (privateData.reviewKeyword as string) || '',
            reviewKeywordHash: data.reviewKeywordHash || '',
            reviewKeywordEnabled: Boolean(data.reviewKeywordEnabled),
            hasCapDocument: Boolean(data.hasCapDocument),
            capUploadedAt: data.capUploadedAt,
            capReviewNote: (privateData.capReviewNote as string) || undefined,
            registeredAt: data.registeredAt || '',
            onboardingCompleted: Boolean(data.onboardingCompleted),
            alertsEnabled: Boolean(data.alertsEnabled),
            verificationStatus: data.verificationStatus || 'Pendiente',
          } as Professional;
        })
      );

      hasCloudDataRef.current = true;
      setIsQuotaExceeded(false);
      setProfessionals(prosWithPrivate);
      setRequests(
        reqSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceRequest, 'id'>) }))
      );
      setZoneSuggestions(
        sugSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ZoneSuggestion, 'id'>) }))
      );
      if (delSnap) {
        const list = delSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<DeletedProfileRecord, 'id'>),
        }));
        list.sort((a, b) => (b.deletedAt || '').localeCompare(a.deletedAt || ''));
        setDeletedProfiles(list);
      }
      return prosWithPrivate;
    } catch (error) {
      if (isQuotaExceededError(error)) {
        console.warn('Cuota diaria de lecturas de Firestore alcanzada en panel admin.');
        notifyQuotaExceeded();
        return [];
      }
      handleFirestoreError(error, OperationType.LIST, 'admin-load');
    } finally {
      adminLoadInFlightRef.current = null;
    }
    })();

    adminLoadInFlightRef.current = task;
    return task;
  }, [notifyQuotaExceeded]);

  const loadSignedInProfessional = useCallback(async (user: User) => {
    try {
      const [myProSnap, reqSnap] = await Promise.all([
        getDocs(query(collection(db, 'professionals'), where('ownerUid', '==', user.uid), limit(1))),
        getDocs(query(collection(db, 'serviceRequests'), limit(100))),
      ]);

      setRequests(
        reqSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceRequest, 'id'>) }))
      );

      if (myProSnap.empty) {
        setCurrentUserId(null);
        return;
      }

      const d = myProSnap.docs[0];
      const data = d.data();
      let privateData: Record<string, unknown> = {};
      let capDoc: CapDocument | undefined;

      try {
        const [pSnap, cSnap] = await Promise.all([
          getDoc(doc(db, 'professionals', d.id, 'private', 'account')),
          getDoc(doc(db, 'professionals', d.id, 'private', 'cap')),
        ]);
        if (pSnap.exists()) privateData = pSnap.data();
        if (cSnap.exists()) {
          const cd = cSnap.data();
          capDoc = {
            fileName: cd.fileName,
            mimeType: cd.mimeType,
            sizeBytes: cd.sizeBytes,
            dataUrl: cd.dataUrl,
            uploadedAt: cd.uploadedAt,
          };
        }
      } catch {
        // ignore if not yet created
      }

      const pro: Professional = {
        id: d.id,
        ownerUid: data.ownerUid || user.uid,
        email: (privateData.email as string) || user.email || '',
        firstName: data.firstName || '',
        lastName: data.lastName || '',
        phone: (privateData.phone as string) || '',
        whatsapp: data.whatsapp || '',
        whatsapp2: data.whatsapp2 || '',
        landlinePhone: data.landlinePhone || '',
        businessName: data.businessName || '',
        ownerLabel: data.ownerLabel || '',
        bio: data.bio || '',
        baseCity: data.baseCity || '',
        workingZones: Array.isArray(data.workingZones) ? data.workingZones : [],
        categories: Array.isArray(data.categories) ? data.categories : [],
        profileImage: data.profileImage,
        gallery: Array.isArray(data.gallery) ? data.gallery : [],
        address: data.address || '',
        schedules: Array.isArray(data.schedules) ? data.schedules : [],
        paymentMethods: Array.isArray(data.paymentMethods) ? data.paymentMethods : [],
        budgetPolicy: data.budgetPolicy || 'Presupuesto sin cargo',
        issuesInvoice: Boolean(data.issuesInvoice),
        service24h: Boolean(data.service24h),
        instagram: data.instagram || '',
        facebook: data.facebook || '',
        website: data.website || '',
        visible: Boolean(data.visible),
        subscriptionStatus: data.subscriptionStatus || 'Mes gratis activo',
        tags: Array.isArray(data.tags) ? data.tags : [],
        adminMessages: Array.isArray(privateData.adminMessages)
          ? (privateData.adminMessages as Professional['adminMessages'])
          : [],
        reviews: [],
        reviewCount: typeof data.reviewCount === 'number' ? data.reviewCount : 0,
        reviewSum: typeof data.reviewSum === 'number' ? data.reviewSum : 0,
        reviewsLoaded: false,
        galleryLoaded: false,
        reviewKeyword: (privateData.reviewKeyword as string) || '',
        reviewKeywordHash: data.reviewKeywordHash || '',
        reviewKeywordEnabled: Boolean(data.reviewKeywordEnabled),
        capDocument: capDoc,
        hasCapDocument: Boolean(data.hasCapDocument || capDoc),
        capUploadedAt: data.capUploadedAt || capDoc?.uploadedAt,
        capReviewNote: (privateData.capReviewNote as string) || undefined,
        registeredAt: data.registeredAt || '',
        onboardingCompleted: Boolean(data.onboardingCompleted),
        alertsEnabled: Boolean(data.alertsEnabled),
        verificationStatus: data.verificationStatus || 'Pendiente',
      };

      setProfessionals((prev) => {
        const exists = prev.some((p) => p.id === pro.id);
        return exists ? prev.map((p) => (p.id === pro.id ? { ...p, ...pro } : p)) : [pro, ...prev];
      });
      setCurrentUserId(pro.id);
    } catch (error) {
      if (isQuotaExceededError(error)) {
        console.warn('Cuota diaria de lecturas de Firestore alcanzada al cargar perfil profesional.');
        notifyQuotaExceeded();
      } else {
        console.error('Error cargando perfil del profesional:', error);
      }
    }
  }, [notifyQuotaExceeded]);

  // ── Listener de Firebase Auth ──────────────────────────────────────────
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      if (!user) {
        adminLoadedUidRef.current = null;
        setIsAdminAuthenticated(false);
        setCurrentUserId(null);
        setRequests([]);
        setZoneSuggestions([]);
        setDeletedProfiles([]);
        setAuthReady(true);
        return;
      }

      const isAdminUser =
        user.emailVerified &&
        user.email?.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase();

      setIsAdminAuthenticated(isAdminUser);

      if (isAdminUser) {
        try {
          if (adminLoadedUidRef.current !== user.uid) {
            adminLoadedUidRef.current = user.uid;
            const loadedPros = await loadAdminData();
            const myPro = loadedPros.find((p) => p.ownerUid === user.uid);
            setCurrentUserId(myPro ? myPro.id : null);
          }
        } catch (err) {
          adminLoadedUidRef.current = null;
          console.error(err);
        }
      } else {
        await loadSignedInProfessional(user);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [loadAdminData, loadSignedInProfessional]);

  const currentProfessional = currentUserId
    ? professionals.find((p) => p.id === currentUserId) ?? null
    : null;

  // ── Crear o iniciar sesión con Google ──────────────────────────────────
  const loginWithGoogle = useCallback(
    async (target: 'professional' | 'admin' = 'professional') => {
      try {
        const cred = await signInWithPopup(auth, googleProvider);
        const user = cred.user;

        if (target === 'admin') {
          if (
            !user.emailVerified ||
            user.email?.toLowerCase() !== PRIMARY_ADMIN_EMAIL.toLowerCase()
          ) {
            await signOut(auth);
            showToast('Esta cuenta no tiene autorización para acceder.', 'error');
            return;
          }
          setIsAdminAuthenticated(true);
          if (adminLoadedUidRef.current !== user.uid) {
            adminLoadedUidRef.current = user.uid;
            const loadedPros = await loadAdminData();
            const myPro = loadedPros.find((p) => p.ownerUid === user.uid);
            setCurrentUserId(myPro ? myPro.id : null);
          }
          showToast('Acceso concedido al Panel de Administrador en la nube.');
          return;
        }

        // Flujo profesional: buscar si ya tiene perfil en Firestore
        const myProSnap = await getDocs(
          query(collection(db, 'professionals'), where('ownerUid', '==', user.uid), limit(1))
        );

        if (!myProSnap.empty) {
          await loadSignedInProfessional(user);
          const onboardingDone = Boolean(myProSnap.docs[0].data()?.onboardingCompleted);
          setRoute(onboardingDone ? { page: 'dashboard' } : { page: 'onboarding', step: 1 });
          window.scrollTo({ top: 0, behavior: 'smooth' });
          showToast(`¡Hola de nuevo, ${user.displayName?.split(' ')[0] || 'profesional'}!`);
          return;
        }

        // Crear nuevo perfil profesional en una escritura atómica (batch)
        const parts = (user.displayName || 'Nuevo Profesional').trim().split(/\s+/);
        const firstName = parts[0] || 'Profesional';
        const lastName = parts.slice(1).join(' ') || '';
        const newId = generateId('pro');

        const newPro: Professional = {
          id: newId,
          ownerUid: user.uid,
          email: user.email || '',
          firstName,
          lastName,
          phone: '',
          whatsapp: '',
          whatsapp2: '',
          landlinePhone: '',
          businessName: user.displayName || firstName,
          ownerLabel: '',
          bio: '',
          baseCity: '',
          workingZones: [],
          categories: [],
          gallery: [],
          address: '',
          schedules: [
            { id: generateId('sch'), days: ['L', 'M', 'X', 'J', 'V'], from: '09:00', to: '18:00' },
          ],
          paymentMethods: ['Efectivo', 'Transferencia bancaria'],
          budgetPolicy: 'Presupuesto sin cargo',
          issuesInvoice: false,
          service24h: false,
          instagram: '',
          facebook: '',
          website: '',
          visible: true,
          subscriptionStatus: 'Mes gratis activo',
          tags: [],
          adminMessages: [],
          reviews: [],
          reviewCount: 0,
          reviewSum: 0,
          reviewsLoaded: true,
          reviewKeyword: '',
          reviewKeywordEnabled: false,
          hasCapDocument: false,
          registeredAt: new Date().toISOString().slice(0, 10),
          onboardingCompleted: false,
          alertsEnabled: false,
          verificationStatus: 'Pendiente',
        };

        const batch = writeBatch(db);
        batch.set(doc(db, 'professionals', newId), buildPublicProDoc(newPro, user.uid));
        batch.set(
          doc(db, 'professionals', newId, 'private', 'account'),
          buildPrivateAccountDoc(newPro, user.uid)
        );
        await batch.commit();

        setProfessionals((prev) => [newPro, ...prev]);
        setCurrentUserId(newId);
        setRoute({ page: 'onboarding', step: 1 });
        window.scrollTo({ top: 0, behavior: 'smooth' });
        showToast('¡Cuenta creada en la nube! Completá tu perfil en 3 pasos.');
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        if (msg.includes('popup-closed-by-user')) return;
        if (msg.includes('unauthorized-domain')) {
          showToast(
            'Agregá este dominio en Firebase Console → Authentication → Authorized domains.',
            'error'
          );
          return;
        }
        showToast('No se pudo iniciar sesión con Google. Intentá nuevamente.', 'error');
        console.error(error);
      }
    },
    [loadAdminData, loadSignedInProfessional, showToast]
  );

  const logoutProfessional = useCallback(async () => {
    await signOut(auth);
    setCurrentUserId(null);
    setRoute({ page: 'home' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Cerraste sesión correctamente.', 'info');
  }, [showToast]);

  const logoutAdmin = useCallback(async () => {
    await signOut(auth);
    setIsAdminAuthenticated(false);
    if (window.location.hash === ADMIN_HASH_ROUTE) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setRoute({ page: 'home' });
    showToast('Saliste del Panel de Administrador.', 'info');
  }, [showToast]);

  // ── Sembrado inicial de ejemplo (solo por clic explícito del Admin) ──
  const seedInitialDataToCloud = useCallback(async () => {
    if (!isAdminAuthenticated || !authUser) return;
    setIsSeeding(true);
    try {
      const batch = writeBatch(db);

      for (const cat of INITIAL_CATEGORIES) {
        const data: Record<string, unknown> = {
          name: cat.name,
          description: cat.description,
          iconName: cat.iconName,
        };
        if (cat.imageUrl) data.imageUrl = cat.imageUrl;
        batch.set(doc(db, 'categories', cat.id), data);
      }

      for (const city of INITIAL_CITIES) {
        batch.set(doc(db, 'cities', city.id), {
          name: city.name,
          province: city.province,
        });
      }

      for (const biz of INITIAL_PARTNER_BUSINESSES) {
        batch.set(doc(db, 'partnerBusinesses', biz.id), {
          name: biz.name,
          rubro: biz.rubro,
          city: biz.city,
          address: biz.address,
          phone: biz.phone,
        });
      }

      batch.set(doc(db, 'settings', 'subscription'), { ...DEFAULT_SUBSCRIPTION_CONFIG });

      for (const pro of INITIAL_PROFESSIONALS) {
        const kwHash = pro.reviewKeyword ? await hashReviewKeyword(pro.reviewKeyword) : '';
        const prepared: Professional = {
          ...pro,
          ownerUid: authUser.uid,
          reviewKeywordHash: kwHash || undefined,
          reviewKeywordEnabled: Boolean(kwHash),
          hasCapDocument: false,
          verificationStatus: pro.verificationStatus === 'Verificado' ? 'Pendiente' : pro.verificationStatus,
          tags: pro.tags.filter((t) => t !== 'Verificado'),
          reviewCount: pro.reviews.length,
          reviewSum: pro.reviews.reduce((acc, r) => acc + r.rating, 0),
        };
        batch.set(doc(db, 'professionals', pro.id), buildPublicProDoc(prepared, authUser.uid));
        if (pro.gallery && pro.gallery.length > 0) {
          batch.set(doc(db, 'professionals', pro.id, 'public', 'gallery'), {
            images: pro.gallery.slice(0, MAX_GALLERY_IMAGES),
          });
        }
        batch.set(
          doc(db, 'professionals', pro.id, 'private', 'account'),
          buildPrivateAccountDoc(prepared, authUser.uid)
        );
        for (const rev of pro.reviews) {
          batch.set(doc(db, 'professionals', pro.id, 'reviews', rev.id), {
            authorName: rev.authorName.slice(0, 80),
            rating: rev.rating,
            comment: rev.comment.slice(0, 800),
            date: rev.date.slice(0, 20),
            ...(rev.zone ? { zone: rev.zone.slice(0, 80) } : {}),
          });
        }
      }

      for (const req of INITIAL_REQUESTS) {
        batch.set(doc(db, 'serviceRequests', req.id), {
          clientName: req.clientName,
          clientPhone: req.clientPhone,
          category: req.category,
          city: req.city,
          description: req.description,
          createdAt: req.createdAt,
          takenByIds: req.takenByIds,
        });
      }

      batch.set(doc(db, 'meta', 'seedStatus'), {
        seeded: true,
        seededAt: new Date().toISOString(),
        seededBy: authUser.uid,
      });

      await batch.commit();
      clearPublicCatalogCache();
      setIsDatabaseSeeded(true);
      await loadPublicCatalog({ force: true });
      await loadAdminData();
      showToast('¡Datos iniciales cargados en la nube! Ya son visibles para todos.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'meta/seedStatus');
    } finally {
      setIsSeeding(false);
    }
  }, [authUser, isAdminAuthenticated, loadAdminData, loadPublicCatalog, showToast]);

  // ── Actualización de perfil profesional ────────────────────────────────
  const updateProfessional = useCallback(
    async (id: string, patch: Partial<Professional>) => {
      const existing = professionals.find((p) => p.id === id);
      if (!existing) return;

      const publicUpdate: Record<string, unknown> = {};
      const privateUpdate: Record<string, unknown> = {};

      const publicStringKeys: (keyof Professional)[] = [
        'firstName',
        'lastName',
        'whatsapp',
        'whatsapp2',
        'landlinePhone',
        'businessName',
        'ownerLabel',
        'bio',
        'baseCity',
        'address',
        'budgetPolicy',
        'instagram',
        'facebook',
        'website',
      ];
      for (const key of publicStringKeys) {
        if (patch[key] !== undefined) {
          const val = patch[key];
          if ((key === 'whatsapp2' || key === 'landlinePhone') && typeof val === 'string') {
            publicUpdate[key] = val.slice(0, 40);
          } else if (key === 'ownerLabel' && typeof val === 'string') {
            publicUpdate[key] = val.slice(0, 100);
          } else if (key === 'website' && typeof val === 'string') {
            publicUpdate[key] = val.slice(0, 300);
          } else {
            publicUpdate[key] = val;
          }
        }
      }

      if (patch.workingZones !== undefined) {
        publicUpdate.workingZones = patch.workingZones.slice(0, 30);
        if (patch.baseCity === undefined && patch.workingZones.length > 0) {
          publicUpdate.baseCity = patch.workingZones[0];
        }
      }
      if (patch.categories !== undefined) publicUpdate.categories = patch.categories.slice(0, 15);
      let nextGallery: string[] | undefined;
      if (patch.gallery !== undefined) {
        nextGallery = patch.gallery.slice(0, MAX_GALLERY_IMAGES);
        publicUpdate.gallery = [];
      }
      if (patch.schedules !== undefined) publicUpdate.schedules = patch.schedules.slice(0, 10);
      if (patch.paymentMethods !== undefined)
        publicUpdate.paymentMethods = patch.paymentMethods.slice(0, 10);
      if (patch.issuesInvoice !== undefined) publicUpdate.issuesInvoice = Boolean(patch.issuesInvoice);
      if (patch.service24h !== undefined) publicUpdate.service24h = Boolean(patch.service24h);
      if (patch.onboardingCompleted !== undefined)
        publicUpdate.onboardingCompleted = Boolean(patch.onboardingCompleted);
      if (patch.alertsEnabled !== undefined) publicUpdate.alertsEnabled = Boolean(patch.alertsEnabled);
      if ('profileImage' in patch) {
        publicUpdate.profileImage = patch.profileImage ? patch.profileImage : deleteField();
      }
      if (patch.reviewKeyword !== undefined) {
        const cleanKw = patch.reviewKeyword.trim();
        privateUpdate.reviewKeyword = cleanKw ? cleanKw : deleteField();
        if (cleanKw) {
          const hash = await hashReviewKeyword(cleanKw);
          publicUpdate.reviewKeywordHash = hash;
          publicUpdate.reviewKeywordEnabled = true;
          patch.reviewKeywordHash = hash;
          patch.reviewKeywordEnabled = true;
        } else {
          publicUpdate.reviewKeywordHash = deleteField();
          publicUpdate.reviewKeywordEnabled = false;
          patch.reviewKeywordHash = '';
          patch.reviewKeywordEnabled = false;
        }
      }
      if (patch.phone !== undefined) privateUpdate.phone = patch.phone.slice(0, 40);
      if (patch.email !== undefined) privateUpdate.email = patch.email.slice(0, 160);

      try {
        if (Object.keys(publicUpdate).length > 0) {
          await updateDoc(doc(db, 'professionals', id), publicUpdate);
        }
        if (nextGallery !== undefined) {
          await setDoc(doc(db, 'professionals', id, 'public', 'gallery'), {
            images: nextGallery,
          });
          writeCachedGallery(id, nextGallery);
        }
        if (Object.keys(privateUpdate).length > 0) {
          await updateDoc(doc(db, 'professionals', id, 'private', 'account'), privateUpdate);
        }
        if (Object.keys(publicUpdate).length > 0) {
          await bumpCatalogVersion();
        }
        setProfessionals((prev) =>
          prev.map((p) => {
            if (p.id !== id) return p;
            const nextZones = patch.workingZones ?? p.workingZones;
            return {
              ...p,
              ...patch,
              ...(nextGallery !== undefined
                ? { gallery: nextGallery, galleryLoaded: true }
                : {}),
              baseCity: patch.baseCity ?? (nextZones.length > 0 ? nextZones[0] : p.baseCity),
            };
          })
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `professionals/${id}`);
      }
    },
    [professionals]
  );

  const uploadCapDocument = useCallback(
    async (id: string, cap: CapDocument) => {
      const target = professionals.find((p) => p.id === id);
      const ownerUid = target?.ownerUid || authUser?.uid;
      if (!ownerUid) return;

      try {
        await setDoc(doc(db, 'professionals', id, 'private', 'cap'), {
          ownerUid,
          fileName: cap.fileName.slice(0, 180),
          mimeType: cap.mimeType.slice(0, 100),
          sizeBytes: cap.sizeBytes,
          dataUrl: cap.dataUrl,
          uploadedAt: cap.uploadedAt.slice(0, 20),
        });
        await updateDoc(doc(db, 'professionals', id), {
          hasCapDocument: true,
          capUploadedAt: cap.uploadedAt.slice(0, 20),
          verificationStatus: 'Pendiente',
        });
        setProfessionals((prev) =>
          prev.map((p) =>
            p.id === id
              ? {
                  ...p,
                  capDocument: cap,
                  hasCapDocument: true,
                  capUploadedAt: cap.uploadedAt,
                  verificationStatus: 'Pendiente',
                }
              : p
          )
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `professionals/${id}/private/cap`);
      }
    },
    [authUser, professionals]
  );

  const deleteCapDocument = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'professionals', id, 'private', 'cap'));
      await updateDoc(doc(db, 'professionals', id), {
        hasCapDocument: false,
        capUploadedAt: deleteField(),
        verificationStatus: 'No iniciado',
      });
      setProfessionals((prev) =>
        prev.map((p) =>
          p.id === id
            ? {
                ...p,
                capDocument: undefined,
                hasCapDocument: false,
                capUploadedAt: undefined,
                verificationStatus: 'No iniciado',
              }
            : p
        )
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `professionals/${id}/private/cap`);
    }
  }, []);

  const loadCapDocument = useCallback(async (id: string): Promise<CapDocument | null> => {
    try {
      const snap = await getDoc(doc(db, 'professionals', id, 'private', 'cap'));
      if (!snap.exists()) return null;
      const d = snap.data();
      const cap: CapDocument = {
        fileName: d.fileName,
        mimeType: d.mimeType,
        sizeBytes: d.sizeBytes,
        dataUrl: d.dataUrl,
        uploadedAt: d.uploadedAt,
      };
      setProfessionals((prev) =>
        prev.map((p) => (p.id === id ? { ...p, capDocument: cap, hasCapDocument: true } : p))
      );
      return cap;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `professionals/${id}/private/cap`);
    }
  }, []);

  const loadProfessionalReviews = useCallback(
    async (id: string) => {
      const cached = readCachedReviews(id);
      if (cached) {
        setProfessionals((prev) =>
          prev.map((p) => (p.id === id ? { ...p, reviews: cached, reviewsLoaded: true } : p))
        );
        return;
      }
      try {
        const snap = await getDocs(
          query(collection(db, 'professionals', id, 'reviews'), orderBy('date', 'desc'), limit(50))
        );
        const loaded: Review[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Review, 'id'>),
        }));
        writeCachedReviews(id, loaded);
        setProfessionals((prev) =>
          prev.map((p) => (p.id === id ? { ...p, reviews: loaded, reviewsLoaded: true } : p))
        );
      } catch (error) {
        if (isQuotaExceededError(error)) {
          notifyQuotaExceeded();
        } else {
          console.error('Error cargando reseñas:', error);
        }
      }
    },
    [notifyQuotaExceeded]
  );

  const loadProfessionalGallery = useCallback(
    async (id: string) => {
      const cached = readCachedGallery(id);
      if (cached) {
        setProfessionals((prev) =>
          prev.map((p) => (p.id === id ? { ...p, gallery: cached, galleryLoaded: true } : p))
        );
        return;
      }
      try {
        const snap = await getDoc(doc(db, 'professionals', id, 'public', 'gallery'));
        if (snap.exists()) {
          const raw = snap.data()?.images;
          const images = Array.isArray(raw)
            ? raw.filter((u): u is string => typeof u === 'string').slice(0, MAX_GALLERY_IMAGES)
            : [];
          writeCachedGallery(id, images);
          setProfessionals((prev) =>
            prev.map((p) => (p.id === id ? { ...p, gallery: images, galleryLoaded: true } : p))
          );
        } else {
          // Mantiene cualquier galería antigua aún guardada en el documento principal
          setProfessionals((prev) =>
            prev.map((p) =>
              p.id === id
                ? { ...p, gallery: p.gallery.slice(0, MAX_GALLERY_IMAGES), galleryLoaded: true }
                : p
            )
          );
        }
      } catch (error) {
        if (isQuotaExceededError(error)) {
          notifyQuotaExceeded();
        } else {
          console.error('Error cargando galería:', error);
        }
        setProfessionals((prev) =>
          prev.map((p) => (p.id === id ? { ...p, galleryLoaded: true } : p))
        );
      }
    },
    [notifyQuotaExceeded]
  );

  const deleteProfessionalAccount = useCallback(
    async (id: string, options?: { byAdmin?: boolean }) => {
      try {
        const target = professionals.find((p) => p.id === id);
        const byAdmin = Boolean(options?.byAdmin);
        const recordId = generateId('del');
        const deletedAt = new Date().toISOString().slice(0, 40);
        const recordPayload: Omit<DeletedProfileRecord, 'id'> = {
          originalProId: id.slice(0, 128),
          ownerUid: (byAdmin
            ? target?.ownerUid || ''
            : authUser?.uid || target?.ownerUid || ''
          ).slice(0, 128),
          firstName: (target?.firstName || '').slice(0, 60),
          lastName: (target?.lastName || '').slice(0, 60),
          businessName: (target?.businessName || '').slice(0, 120),
          ...(target?.ownerLabel ? { ownerLabel: target.ownerLabel.slice(0, 100) } : {}),
          email: (target?.email || (!byAdmin ? authUser?.email || '' : '')).slice(0, 160),
          phone: (target?.phone || '').slice(0, 40),
          whatsapp: (target?.whatsapp || '').slice(0, 40),
          categories: (target?.categories || []).slice(0, 15),
          workingZones: (target?.workingZones || []).slice(0, 30),
          registeredAt: (target?.registeredAt || '').slice(0, 20),
          deletedAt,
          deletedBy: byAdmin ? 'admin' : 'professional',
          ...(authUser?.email ? { deletedByEmail: authUser.email.slice(0, 160) } : {}),
        };

        await setDoc(doc(db, 'deletedProfiles', recordId), recordPayload).catch((err) => {
          console.error('No se pudo registrar el perfil en eliminados:', err);
        });

        await deleteDoc(doc(db, 'professionals', id, 'public', 'gallery')).catch(() => {});
        await deleteDoc(doc(db, 'professionals', id, 'private', 'cap')).catch(() => {});
        await deleteDoc(doc(db, 'professionals', id, 'private', 'account')).catch(() => {});
        await deleteDoc(doc(db, 'professionals', id));
        removeCachedReviews(id);
        await bumpCatalogVersion();
        setProfessionals((prev) => prev.filter((p) => p.id !== id));
        setDeletedProfiles((prev) => [{ id: recordId, ...recordPayload }, ...prev]);
        if (currentUserId === id) {
          setCurrentUserId(null);
          if (!byAdmin) {
            setRoute({ page: 'home' });
          }
        }
        showToast(
          byAdmin
            ? 'Perfil eliminado y movido a la pestaña Eliminados.'
            : 'Tu cuenta y todos tus datos fueron eliminados permanentemente.',
          'info'
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `professionals/${id}`);
      }
    },
    [authUser, bumpCatalogVersion, currentUserId, professionals, showToast]
  );

  const removeDeletedProfileRecord = useCallback(
    async (recordId: string) => {
      try {
        await deleteDoc(doc(db, 'deletedProfiles', recordId));
        setDeletedProfiles((prev) => prev.filter((d) => d.id !== recordId));
        showToast('Registro quitado de Eliminados.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `deletedProfiles/${recordId}`);
      }
    },
    [showToast]
  );

  // ── Reseñas públicas ───────────────────────────────────────────────────
  const addReview = useCallback(
    async (professionalId: string, review: Omit<Review, 'id' | 'date'>) => {
      const reviewId = generateId('rev');
      const date = new Date().toISOString().slice(0, 10);
      const payload: Record<string, unknown> = {
        authorName: review.authorName.trim().slice(0, 80),
        rating: review.rating,
        comment: review.comment.trim().slice(0, 800),
        date,
      };
      if (review.zone?.trim()) payload.zone = review.zone.trim().slice(0, 80);

      try {
        const batch = writeBatch(db);
        batch.set(doc(db, 'professionals', professionalId, 'reviews', reviewId), payload);
        batch.update(doc(db, 'professionals', professionalId), {
          reviewCount: increment(1),
          reviewSum: increment(review.rating),
        });
        await batch.commit();

        const newReview: Review = {
          id: reviewId,
          authorName: review.authorName.trim(),
          rating: review.rating,
          comment: review.comment.trim(),
          date,
          ...(review.zone?.trim() ? { zone: review.zone.trim() } : {}),
        };
        setProfessionals((prev) =>
          prev.map((p) => {
            if (p.id !== professionalId) return p;
            const nextReviews = [newReview, ...p.reviews];
            writeCachedReviews(professionalId, nextReviews);
            return {
              ...p,
              reviews: nextReviews,
              reviewCount: (p.reviewCount ?? p.reviews.length) + 1,
              reviewSum:
                (p.reviewSum ?? p.reviews.reduce((a, r) => a + r.rating, 0)) + review.rating,
            };
          })
        );
        showToast('¡Gracias por dejar tu calificación!');
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `professionals/${professionalId}/reviews/${reviewId}`);
      }
    },
    [showToast]
  );

  // ── Pedidos en tu zona ─────────────────────────────────────────────────
  const addServiceRequest = useCallback(
    async (req: Omit<ServiceRequest, 'id' | 'createdAt' | 'takenByIds'>) => {
      const id = generateId('req');
      const createdAt = new Date().toISOString().slice(0, 10);
      const data: Omit<ServiceRequest, 'id'> = {
        clientName: req.clientName.trim().slice(0, 80),
        clientPhone: req.clientPhone.trim().slice(0, 40),
        category: req.category.trim().slice(0, 80),
        city: req.city.trim().slice(0, 80),
        description: req.description.trim().slice(0, 600),
        createdAt,
        takenByIds: [],
      };
      try {
        await setDoc(doc(db, 'serviceRequests', id), data);
        setRequests((prev) => [{ id, ...data }, ...prev]);
        showToast('¡Tu pedido fue publicado! Hasta 3 profesionales de la zona podrán tomarlo.');
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `serviceRequests/${id}`);
      }
    },
    [showToast]
  );

  const takeServiceRequest = useCallback(
    async (requestId: string, professionalId: string) => {
      const target = requests.find((r) => r.id === requestId);
      if (!target || target.takenByIds.includes(professionalId) || target.takenByIds.length >= 3) {
        return;
      }
      const nextTaken = [...target.takenByIds, professionalId];
      try {
        await updateDoc(doc(db, 'serviceRequests', requestId), { takenByIds: nextTaken });
        setRequests((prev) =>
          prev.map((r) => (r.id === requestId ? { ...r, takenByIds: nextTaken } : r))
        );
        showToast('Tomaste este pedido. Ya podés contactar al cliente por WhatsApp.');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `serviceRequests/${requestId}`);
      }
    },
    [requests, showToast]
  );

  // ── Sugerencias de zona ────────────────────────────────────────────────
  const suggestZone = useCallback(
    async (zoneName: string, province: string, suggestedBy?: string) => {
      const id = generateId('sug');
      const data: Omit<ZoneSuggestion, 'id'> = {
        zoneName: zoneName.trim().slice(0, 80),
        province: province.trim().slice(0, 80) || 'Córdoba',
        suggestedBy: (suggestedBy || 'Usuario').slice(0, 80),
        date: new Date().toISOString().slice(0, 10),
      };
      try {
        await setDoc(doc(db, 'zoneSuggestions', id), data);
        setZoneSuggestions((prev) => [{ id, ...data }, ...prev]);
        showToast(`¡Gracias! Recibimos tu sugerencia para sumar ${zoneName}.`);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `zoneSuggestions/${id}`);
      }
    },
    [showToast]
  );

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => !prev);
  }, []);

  // ── Acciones Admin (directo a Cloud Firestore) ─────────────────────────
  const toggleProfessionalVisibility = useCallback(
    async (id: string) => {
      const target = professionals.find((p) => p.id === id);
      if (!target) return;
      const next = !target.visible;
      try {
        await updateDoc(doc(db, 'professionals', id), { visible: next });
        await bumpCatalogVersion();
        setProfessionals((prev) => prev.map((p) => (p.id === id ? { ...p, visible: next } : p)));
        showToast(
          next
            ? `${target.firstName} ${target.lastName} ahora es visible para todos.`
            : `${target.firstName} ${target.lastName} fue ocultado de las búsquedas públicas.`,
          next ? 'success' : 'info'
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `professionals/${id}`);
      }
    },
    [bumpCatalogVersion, professionals, showToast]
  );

  const setProfessionalSubscriptionStatus = useCallback(
    async (id: string, status: SubscriptionStatus) => {
      try {
        await updateDoc(doc(db, 'professionals', id), { subscriptionStatus: status });
        await bumpCatalogVersion();
        setProfessionals((prev) =>
          prev.map((p) => (p.id === id ? { ...p, subscriptionStatus: status } : p))
        );
        showToast(`Estado de pago actualizado a "${status}" en la nube.`);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `professionals/${id}`);
      }
    },
    [bumpCatalogVersion, showToast]
  );

  const toggleProfessionalTag = useCallback(
    async (id: string, tag: string) => {
      const cleanTag = tag.trim();
      if (!cleanTag || cleanTag.toLowerCase() === 'verificado') return;
      const target = professionals.find((p) => p.id === id);
      if (!target) return;
      const nextTags = target.tags.includes(cleanTag)
        ? target.tags.filter((t) => t !== cleanTag)
        : [...target.tags, cleanTag];
      try {
        await updateDoc(doc(db, 'professionals', id), { tags: nextTags.slice(0, 15) });
        await bumpCatalogVersion();
        setProfessionals((prev) =>
          prev.map((p) => (p.id === id ? { ...p, tags: nextTags.slice(0, 15) } : p))
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `professionals/${id}`);
      }
    },
    [bumpCatalogVersion, professionals]
  );

  const renameProfessionalTag = useCallback(
    async (id: string, oldTag: string, newTag: string) => {
      const cleanOld = oldTag.trim();
      const cleanNew = newTag.trim();
      if (
        !cleanOld ||
        !cleanNew ||
        cleanOld.toLowerCase() === 'verificado' ||
        cleanNew.toLowerCase() === 'verificado'
      ) {
        return;
      }
      const target = professionals.find((p) => p.id === id);
      if (!target) return;
      if (!target.tags.includes(cleanOld)) return;

      const deduped: string[] = [];
      for (const t of target.tags) {
        const candidate = t === cleanOld ? cleanNew : t;
        if (!deduped.some((existing) => existing.toLowerCase() === candidate.toLowerCase())) {
          deduped.push(candidate);
        }
      }
      const nextTags = deduped.slice(0, 15);
      try {
        await updateDoc(doc(db, 'professionals', id), { tags: nextTags });
        await bumpCatalogVersion();
        setProfessionals((prev) =>
          prev.map((p) => (p.id === id ? { ...p, tags: nextTags } : p))
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `professionals/${id}`);
      }
    },
    [bumpCatalogVersion, professionals]
  );

  const sendAdminMessage = useCallback(
    async (id: string, text: string) => {
      const clean = text.trim();
      if (!clean) return;
      const target = professionals.find((p) => p.id === id);
      if (!target) return;
      const nextMessages = [
        {
          id: generateId('msg'),
          text: clean,
          date: new Date().toISOString().slice(0, 10),
          read: false,
        },
        ...target.adminMessages,
      ].slice(0, 50);
      try {
        await updateDoc(doc(db, 'professionals', id, 'private', 'account'), {
          adminMessages: nextMessages,
        });
        setProfessionals((prev) =>
          prev.map((p) => (p.id === id ? { ...p, adminMessages: nextMessages } : p))
        );
        showToast('Aviso interno enviado al Dashboard del profesional.');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `professionals/${id}/private/account`);
      }
    },
    [professionals, showToast]
  );

  const markAdminMessagesRead = useCallback(
    async (id: string) => {
      const target = professionals.find((p) => p.id === id);
      if (!target) return;
      const nextMessages = target.adminMessages.map((m) => ({ ...m, read: true }));
      try {
        await updateDoc(doc(db, 'professionals', id, 'private', 'account'), {
          adminMessages: nextMessages,
        });
        setProfessionals((prev) =>
          prev.map((p) => (p.id === id ? { ...p, adminMessages: nextMessages } : p))
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `professionals/${id}/private/account`);
      }
    },
    [professionals]
  );

  const approvePremiumVerification = useCallback(
    async (id: string) => {
      const target = professionals.find((p) => p.id === id);
      if (!target) return;
      if (!target.hasCapDocument && !target.capDocument) {
        return;
      }
      const nextTags = target.tags.includes('Verificado')
        ? target.tags
        : [...target.tags, 'Verificado'];
      const nextMessages = [
        {
          id: generateId('msg'),
          text: '¡Felicitaciones! Revisamos tu Certificado de Antecedentes Penales (CAP) y tu perfil ya cuenta con la insignia Verificado Premium con prioridad en las búsquedas.',
          date: new Date().toISOString().slice(0, 10),
          read: false,
        },
        ...target.adminMessages,
      ].slice(0, 50);

      try {
        await updateDoc(doc(db, 'professionals', id), {
          verificationStatus: 'Verificado',
          tags: nextTags,
        });
        await bumpCatalogVersion();
        await updateDoc(doc(db, 'professionals', id, 'private', 'account'), {
          capReviewNote: deleteField(),
          adminMessages: nextMessages,
        });
        setProfessionals((prev) =>
          prev.map((p) =>
            p.id === id
              ? {
                  ...p,
                  verificationStatus: 'Verificado',
                  capReviewNote: undefined,
                  tags: nextTags,
                  adminMessages: nextMessages,
                }
              : p
          )
        );
        showToast('Profesional promovido a Verificado Premium en la nube.');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `professionals/${id}`);
      }
    },
    [bumpCatalogVersion, professionals, showToast]
  );

  const rejectPremiumVerification = useCallback(
    async (id: string, reason?: string) => {
      const target = professionals.find((p) => p.id === id);
      if (!target) return;
      const note =
        reason?.trim() ||
        'No pudimos validar tu Certificado de Antecedentes Penales (CAP). Revisá que sea legible, esté vigente y volvé a subirlo desde tu panel.';
      const nextTags = target.tags.filter((t) => t !== 'Verificado');
      const nextMessages = [
        {
          id: generateId('msg'),
          text: `Revisión de CAP: ${note}`,
          date: new Date().toISOString().slice(0, 10),
          read: false,
        },
        ...target.adminMessages,
      ].slice(0, 50);

      try {
        await updateDoc(doc(db, 'professionals', id), {
          verificationStatus: 'Rechazado',
          tags: nextTags,
        });
        await bumpCatalogVersion();
        await updateDoc(doc(db, 'professionals', id, 'private', 'account'), {
          capReviewNote: note.slice(0, 500),
          adminMessages: nextMessages,
        });
        setProfessionals((prev) =>
          prev.map((p) =>
            p.id === id
              ? {
                  ...p,
                  verificationStatus: 'Rechazado',
                  capReviewNote: note,
                  tags: nextTags,
                  adminMessages: nextMessages,
                }
              : p
          )
        );
        showToast('Se rechazó el CAP y se envió un aviso al profesional.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `professionals/${id}`);
      }
    },
    [bumpCatalogVersion, professionals, showToast]
  );

  const revokePremiumVerification = useCallback(
    async (id: string) => {
      const target = professionals.find((p) => p.id === id);
      if (!target) return;
      const nextTags = target.tags.filter((t) => t !== 'Verificado');
      try {
        await updateDoc(doc(db, 'professionals', id), {
          verificationStatus: 'Pendiente',
          tags: nextTags,
        });
        await bumpCatalogVersion();
        setProfessionals((prev) =>
          prev.map((p) =>
            p.id === id ? { ...p, verificationStatus: 'Pendiente', tags: nextTags } : p
          )
        );
        showToast('Se quitó la insignia Verificado Premium del perfil.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `professionals/${id}`);
      }
    },
    [bumpCatalogVersion, professionals, showToast]
  );

  // ── Categorías ─────────────────────────────────────────────────────────
  const addCategory = useCallback(
    async (name: string, description: string, iconName?: string) => {
      const cleanName = name.trim();
      if (!cleanName) return;
      const id = generateId('cat');
      const resolvedIcon =
        iconName && iconName.trim() ? iconName.trim() : suggestCategoryIconName(cleanName);
      const data: Record<string, unknown> = {
        name: cleanName.slice(0, 80),
        description: description.trim().slice(0, 300),
        iconName: resolvedIcon.slice(0, 40),
      };
      try {
        await setDoc(doc(db, 'categories', id), data);
        await bumpCatalogVersion();
        setCategories((prev) =>
          sortCategoriesAlpha([
            ...prev,
            {
              id,
              name: cleanName,
              description: description.trim(),
              iconName: resolvedIcon,
            },
          ])
        );
        showToast(`Categoría "${cleanName}" guardada en la nube.`);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `categories/${id}`);
      }
    },
    [bumpCatalogVersion, showToast]
  );

  const updateCategory = useCallback(
    async (id: string, name: string, description: string, iconName?: string) => {
      const cleanName = name.trim();
      if (!cleanName) return;
      const resolvedIcon =
        iconName && iconName.trim() ? iconName.trim() : suggestCategoryIconName(cleanName);
      const data: Record<string, unknown> = {
        name: cleanName.slice(0, 80),
        description: description.trim().slice(0, 300),
        iconName: resolvedIcon.slice(0, 40),
      };
      try {
        await setDoc(doc(db, 'categories', id), data);
        await bumpCatalogVersion();
        setCategories((prev) =>
          sortCategoriesAlpha(
            prev.map((c) => {
              if (c.id !== id) return c;
              const next: Category = {
                id: c.id,
                name: cleanName,
                description: description.trim(),
                iconName: resolvedIcon,
              };
              return next;
            })
          )
        );
        showToast('Categoría actualizada en la nube.');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `categories/${id}`);
      }
    },
    [bumpCatalogVersion, showToast]
  );

  const deleteCategory = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'categories', id));
        await bumpCatalogVersion();
        setCategories((prev) => prev.filter((c) => c.id !== id));
        showToast('Categoría eliminada de la nube.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `categories/${id}`);
      }
    },
    [bumpCatalogVersion, showToast]
  );

  // ── Ciudades ───────────────────────────────────────────────────────────
  const addCity = useCallback(
    async (name: string, province: string) => {
      const cleanName = name.trim();
      if (!cleanName) return;
      const id = generateId('city');
      const data = {
        name: cleanName.slice(0, 80),
        province: (province.trim() || 'Córdoba').slice(0, 80),
      };
      try {
        await setDoc(doc(db, 'cities', id), data);
        await bumpCatalogVersion();
        setCities((prev) => [...prev, { id, ...data }]);
        showToast(`Ciudad "${cleanName}" guardada en la nube.`);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `cities/${id}`);
      }
    },
    [bumpCatalogVersion, showToast]
  );

  const updateCity = useCallback(
    async (id: string, name: string, province: string) => {
      const data = { name: name.trim().slice(0, 80), province: province.trim().slice(0, 80) };
      try {
        await setDoc(doc(db, 'cities', id), data);
        await bumpCatalogVersion();
        setCities((prev) => prev.map((c) => (c.id === id ? { id, ...data } : c)));
        showToast('Ciudad actualizada en la nube.');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `cities/${id}`);
      }
    },
    [bumpCatalogVersion, showToast]
  );

  const deleteCity = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'cities', id));
        await bumpCatalogVersion();
        setCities((prev) => prev.filter((c) => c.id !== id));
        showToast('Ciudad eliminada de la nube.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `cities/${id}`);
      }
    },
    [bumpCatalogVersion, showToast]
  );

  // ── Negocios adheridos (carteles del inicio) ───────────────────────────
  const addPartnerBusiness = useCallback(
    async (bizData: Omit<PartnerBusiness, 'id'>) => {
      const cleanName = bizData.name.trim();
      if (!cleanName) return;
      const id = generateId('biz');
      const data = {
        name: cleanName.slice(0, 100),
        rubro: bizData.rubro.trim().slice(0, 100),
        city: bizData.city.trim().slice(0, 80),
        address: bizData.address.trim().slice(0, 160),
        phone: bizData.phone.trim().slice(0, 50),
      };
      try {
        await setDoc(doc(db, 'partnerBusinesses', id), data);
        await bumpCatalogVersion();
        setPartnerBusinesses((prev) => [...prev, { id, ...data }]);
        showToast(`Negocio "${cleanName}" guardado en la nube.`);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `partnerBusinesses/${id}`);
      }
    },
    [bumpCatalogVersion, showToast]
  );

  const updatePartnerBusiness = useCallback(
    async (id: string, bizData: Omit<PartnerBusiness, 'id'>) => {
      const cleanName = bizData.name.trim();
      if (!cleanName) return;
      const data = {
        name: cleanName.slice(0, 100),
        rubro: bizData.rubro.trim().slice(0, 100),
        city: bizData.city.trim().slice(0, 80),
        address: bizData.address.trim().slice(0, 160),
        phone: bizData.phone.trim().slice(0, 50),
      };
      try {
        await setDoc(doc(db, 'partnerBusinesses', id), data);
        await bumpCatalogVersion();
        setPartnerBusinesses((prev) => prev.map((biz) => (biz.id === id ? { id, ...data } : biz)));
        showToast('Negocio actualizado en la nube.');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `partnerBusinesses/${id}`);
      }
    },
    [bumpCatalogVersion, showToast]
  );

  const deletePartnerBusiness = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'partnerBusinesses', id));
        await bumpCatalogVersion();
        setPartnerBusinesses((prev) => prev.filter((biz) => biz.id !== id));
        showToast('Negocio eliminado de la nube.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `partnerBusinesses/${id}`);
      }
    },
    [bumpCatalogVersion, showToast]
  );

  // ── Configuración global de suscripción y WhatsApp ─────────────────────
  const updateSubscriptionConfig = useCallback(
    async (patch: Partial<SubscriptionConfig>) => {
      const next: SubscriptionConfig = { ...subscriptionConfig, ...patch };
      try {
        await setDoc(doc(db, 'settings', 'subscription'), next);
        await bumpCatalogVersion();
        setSubscriptionConfig(next);
        showToast('Configuración de suscripción guardada en la nube.');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'settings/subscription');
      }
    },
    [bumpCatalogVersion, subscriptionConfig, showToast]
  );

  return (
    <AppContext.Provider
      value={{
        route,
        navigate,
        goHomeAndFilter,
        searchCategory,
        setSearchCategory,
        searchCity,
        setSearchCity,
        shouldScrollToResults,
        clearScrollFlag,
        isLoadingData,
        isSeeding,
        isDatabaseSeeded,
        isQuotaExceeded,
        authReady,
        authUser,
        professionals,
        categories,
        cities,
        requests,
        partnerBusinesses,
        subscriptionConfig,
        zoneSuggestions,
        deletedProfiles,
        currentProfessional,
        isAdminAuthenticated,
        loginWithGoogle,
        logoutProfessional,
        updateProfessional,
        uploadCapDocument,
        deleteCapDocument,
        loadCapDocument,
        loadProfessionalReviews,
        loadProfessionalGallery,
        deleteProfessionalAccount,
        removeDeletedProfileRecord,
        addReview,
        addServiceRequest,
        takeServiceRequest,
        suggestZone,
        darkMode,
        toggleDarkMode,
        logoutAdmin,
        seedInitialDataToCloud,
        toggleProfessionalVisibility,
        setProfessionalSubscriptionStatus,
        toggleProfessionalTag,
        renameProfessionalTag,
        sendAdminMessage,
        markAdminMessagesRead,
        approvePremiumVerification,
        rejectPremiumVerification,
        revokePremiumVerification,
        addCategory,
        updateCategory,
        deleteCategory,
        addCity,
        updateCity,
        deleteCity,
        addPartnerBusiness,
        updatePartnerBusiness,
        deletePartnerBusiness,
        updateSubscriptionConfig,
        legalModal,
        setLegalModal,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp debe usarse dentro de AppProvider');
  return ctx;
}
