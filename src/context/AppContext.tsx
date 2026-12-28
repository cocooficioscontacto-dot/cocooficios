import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  AppRoute,
  Category,
  City,
  PartnerBusiness,
  Professional,
  Review,
  ServiceRequest,
  SubscriptionConfig,
  SubscriptionStatus,
  ZoneSuggestion,
} from '../types';
import {
  ADMIN_CREDENTIALS,
  DEFAULT_SUBSCRIPTION_CONFIG,
  INITIAL_CATEGORIES,
  INITIAL_CITIES,
  INITIAL_PARTNER_BUSINESSES,
  INITIAL_PROFESSIONALS,
  INITIAL_REQUESTS,
} from '../data/seedData';
import { generateId } from '../utils/format';

const STORAGE_KEYS = {
  professionals: 'coco_oficios_professionals_v1',
  categories: 'coco_oficios_categories_v1',
  cities: 'coco_oficios_cities_v1',
  requests: 'coco_oficios_requests_v1',
  partners: 'coco_oficios_partners_v1',
  subscription: 'coco_oficios_subscription_v1',
  suggestions: 'coco_oficios_zone_suggestions_v1',
  session: 'coco_oficios_session_v1',
  adminSession: 'coco_oficios_admin_session_v1',
  adminCredentials: 'coco_oficios_admin_creds_v1',
  theme: 'coco_oficios_theme_v1',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function sortCategoriesAlpha(list: Category[]): Category[] {
  return [...list].sort((a, b) =>
    a.name.localeCompare(b.name, 'es', { sensitivity: 'base' })
  );
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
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

  // Datos persistidos
  professionals: Professional[];
  categories: Category[];
  cities: City[];
  requests: ServiceRequest[];
  partnerBusinesses: PartnerBusiness[];
  subscriptionConfig: SubscriptionConfig;
  zoneSuggestions: ZoneSuggestion[];

  // Sesión profesional
  currentProfessional: Professional | null;
  isAdminAuthenticated: boolean;
  registerProfessional: (data: RegisterPayload) => { ok: boolean; error?: string };
  loginProfessional: (email: string, password: string) => { ok: boolean; error?: string };
  loginWithGoogleSimulated: () => void;
  logoutProfessional: () => void;
  updateProfessional: (id: string, patch: Partial<Professional>) => void;
  deleteProfessionalAccount: (id: string) => void;

  // Reseñas
  addReview: (professionalId: string, review: Omit<Review, 'id' | 'date'>) => void;

  // Pedidos en zona
  addServiceRequest: (req: Omit<ServiceRequest, 'id' | 'createdAt' | 'takenByIds'>) => void;
  takeServiceRequest: (requestId: string, professionalId: string) => void;

  // Sugerencias de zona
  suggestZone: (zoneName: string, province: string, suggestedBy?: string) => void;

  // Tema claro / oscuro
  darkMode: boolean;
  toggleDarkMode: () => void;

  // Acciones Admin
  adminCredentials: { username: string; password: string };
  updateAdminCredentials: (username: string, password: string) => void;
  loginAdmin: () => void;
  logoutAdmin: () => void;
  toggleProfessionalVisibility: (id: string) => void;
  setProfessionalSubscriptionStatus: (id: string, status: SubscriptionStatus) => void;
  toggleProfessionalTag: (id: string, tag: string) => void;
  sendAdminMessage: (id: string, text: string) => void;
  markAdminMessagesRead: (id: string) => void;
  approvePremiumVerification: (id: string) => void;
  rejectPremiumVerification: (id: string, reason?: string) => void;
  revokePremiumVerification: (id: string) => void;

  addCategory: (name: string, description: string, iconName?: string, imageUrl?: string) => void;
  updateCategory: (id: string, name: string, description: string, imageUrl?: string) => void;
  deleteCategory: (id: string) => void;

  addCity: (name: string, province: string) => void;
  updateCity: (id: string, name: string, province: string) => void;
  deleteCity: (id: string) => void;

  addPartnerBusiness: (data: Omit<PartnerBusiness, 'id'>) => void;
  updatePartnerBusiness: (id: string, data: Omit<PartnerBusiness, 'id'>) => void;
  deletePartnerBusiness: (id: string) => void;

  updateSubscriptionConfig: (patch: Partial<SubscriptionConfig>) => void;

  // Modales legales / globales
  legalModal: 'terms' | 'privacy' | 'suggest-zone' | null;
  setLegalModal: (modal: 'terms' | 'privacy' | 'suggest-zone' | null) => void;

  // Toasts
  toasts: ToastItem[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<AppRoute>({ page: 'home' });
  const [searchCategory, setSearchCategory] = useState('');
  const [searchCity, setSearchCity] = useState('');
  const [shouldScrollToResults, setShouldScrollToResults] = useState(false);

  const [professionals, setProfessionals] = useState<Professional[]>(() =>
    loadJson(STORAGE_KEYS.professionals, INITIAL_PROFESSIONALS)
  );
  const [categories, setCategories] = useState<Category[]>(() =>
    sortCategoriesAlpha(loadJson(STORAGE_KEYS.categories, INITIAL_CATEGORIES))
  );
  const [cities, setCities] = useState<City[]>(() =>
    loadJson(STORAGE_KEYS.cities, INITIAL_CITIES)
  );
  const [requests, setRequests] = useState<ServiceRequest[]>(() =>
    loadJson(STORAGE_KEYS.requests, INITIAL_REQUESTS)
  );
  const [partnerBusinesses, setPartnerBusinesses] = useState<PartnerBusiness[]>(() =>
    loadJson(STORAGE_KEYS.partners, INITIAL_PARTNER_BUSINESSES)
  );
  const [subscriptionConfig, setSubscriptionConfig] = useState<SubscriptionConfig>(() => {
    const stored = loadJson(STORAGE_KEYS.subscription, DEFAULT_SUBSCRIPTION_CONFIG);
    const wa = (stored.adminWhatsapp || '').trim();
    if (!wa || wa === '5493549412345') {
      return { ...stored, adminWhatsapp: DEFAULT_SUBSCRIPTION_CONFIG.adminWhatsapp };
    }
    return stored;
  });
  const [zoneSuggestions, setZoneSuggestions] = useState<ZoneSuggestion[]>(() =>
    loadJson(STORAGE_KEYS.suggestions, [])
  );

  const [currentUserId, setCurrentUserId] = useState<string | null>(() =>
    loadJson<string | null>(STORAGE_KEYS.session, null)
  );
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() =>
    loadJson<boolean>(STORAGE_KEYS.adminSession, false)
  );
  const [adminCredentials, setAdminCredentials] = useState<{ username: string; password: string }>(
    () => loadJson(STORAGE_KEYS.adminCredentials, ADMIN_CREDENTIALS)
  );
  const [darkMode, setDarkMode] = useState<boolean>(() =>
    loadJson<boolean>(STORAGE_KEYS.theme, false)
  );

  const [legalModal, setLegalModal] = useState<'terms' | 'privacy' | 'suggest-zone' | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(darkMode));
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.adminCredentials, JSON.stringify(adminCredentials));
  }, [adminCredentials]);

  // Persistir cambios en localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.professionals, JSON.stringify(professionals));
    } catch {
      // Silenciar si la cuota de localStorage está llena
    }
  }, [professionals]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
    } catch {
      // Silenciar si la cuota de localStorage está llena
    }
  }, [categories]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cities, JSON.stringify(cities));
  }, [cities]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.requests, JSON.stringify(requests));
  }, [requests]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.partners, JSON.stringify(partnerBusinesses));
  }, [partnerBusinesses]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.subscription, JSON.stringify(subscriptionConfig));
  }, [subscriptionConfig]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.suggestions, JSON.stringify(zoneSuggestions));
  }, [zoneSuggestions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(currentUserId));
  }, [currentUserId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.adminSession, JSON.stringify(isAdminAuthenticated));
  }, [isAdminAuthenticated]);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const navigate = useCallback((next: AppRoute) => {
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

  const currentProfessional =
    currentUserId ? professionals.find((p) => p.id === currentUserId) ?? null : null;

  const registerProfessional = useCallback(
    (data: RegisterPayload): { ok: boolean; error?: string } => {
      const normalizedEmail = data.email.trim().toLowerCase();
      const exists = professionals.some((p) => p.email.toLowerCase() === normalizedEmail);
      if (exists) {
        return { ok: false, error: 'Ya existe una cuenta registrada con ese correo electrónico.' };
      }

      const newPro: Professional = {
        id: generateId('pro'),
        email: normalizedEmail,
        password: data.password,
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        phone: data.phone.trim(),
        whatsapp: data.phone.trim(),
        businessName: `${data.firstName.trim()} ${data.lastName.trim()}`,
        bio: '',
        baseCity: '',
        workingZones: [],
        categories: [],
        profileImage: undefined,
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
        visible: true,
        subscriptionStatus: 'Mes gratis activo',
        tags: ['Promo Mes Gratis'],
        adminMessages: [],
        reviews: [],
        reviewKeyword: '',
        registeredAt: new Date().toISOString().slice(0, 10),
        onboardingCompleted: false,
        alertsEnabled: false,
        verificationStatus: 'Pendiente',
      };

      setProfessionals((prev) => [newPro, ...prev]);
      setCurrentUserId(newPro.id);
      setRoute({ page: 'onboarding', step: 1 });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast(`¡Bienvenido, ${newPro.firstName}! Completá tu perfil en 3 pasos.`);
      return { ok: true };
    },
    [professionals, showToast]
  );

  const loginProfessional = useCallback(
    (email: string, password: string): { ok: boolean; error?: string } => {
      const found = professionals.find(
        (p) => p.email.toLowerCase() === email.trim().toLowerCase() && p.password === password
      );
      if (!found) {
        return { ok: false, error: 'El correo o la contraseña no coinciden.' };
      }
      setCurrentUserId(found.id);
      if (!found.onboardingCompleted) {
        setRoute({ page: 'onboarding', step: 1 });
      } else {
        setRoute({ page: 'dashboard' });
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast(`¡Hola de nuevo, ${found.firstName}!`);
      return { ok: true };
    },
    [professionals, showToast]
  );

  const loginWithGoogleSimulated = useCallback(() => {
    const demoEmail = 'usuario.google@correo.com';
    const existing = professionals.find((p) => p.email === demoEmail);
    if (existing) {
      setCurrentUserId(existing.id);
      setRoute(existing.onboardingCompleted ? { page: 'dashboard' } : { page: 'onboarding', step: 1 });
      showToast(`Sesión iniciada con Google como ${existing.firstName}.`);
      return;
    }

    const newPro: Professional = {
      id: generateId('pro'),
      email: demoEmail,
      password: 'google-oauth-simulated',
      firstName: 'Sofía',
      lastName: 'Morales',
      phone: '',
      whatsapp: '',
      businessName: 'Sofía Morales — Servicios',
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
      visible: true,
      subscriptionStatus: 'Mes gratis activo',
      tags: ['Promo Mes Gratis'],
      adminMessages: [],
      reviews: [],
      reviewKeyword: '',
      registeredAt: new Date().toISOString().slice(0, 10),
      onboardingCompleted: false,
      alertsEnabled: false,
      verificationStatus: 'Pendiente',
    };
    setProfessionals((prev) => [newPro, ...prev]);
    setCurrentUserId(newPro.id);
    setRoute({ page: 'onboarding', step: 1 });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Cuenta vinculada con Google. Completá tu perfil.');
  }, [professionals, showToast]);

  const logoutProfessional = useCallback(() => {
    setCurrentUserId(null);
    setRoute({ page: 'home' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Cerraste sesión correctamente.', 'info');
  }, [showToast]);

  const updateProfessional = useCallback((id: string, patch: Partial<Professional>) => {
    setProfessionals((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const nextZones = patch.workingZones ?? p.workingZones;
        return {
          ...p,
          ...patch,
          baseCity: patch.baseCity ?? (nextZones.length > 0 ? nextZones[0] : p.baseCity),
        };
      })
    );
  }, []);

  const deleteProfessionalAccount = useCallback(
    (id: string) => {
      setProfessionals((prev) => prev.filter((p) => p.id !== id));
      if (currentUserId === id) {
        setCurrentUserId(null);
        setRoute({ page: 'home' });
      }
      showToast('Tu cuenta y todos tus datos fueron eliminados permanentemente.', 'info');
    },
    [currentUserId, showToast]
  );

  const addReview = useCallback(
    (professionalId: string, review: Omit<Review, 'id' | 'date'>) => {
      const newReview: Review = {
        ...review,
        id: generateId('rev'),
        date: new Date().toISOString().slice(0, 10),
      };
      setProfessionals((prev) =>
        prev.map((p) =>
          p.id === professionalId ? { ...p, reviews: [newReview, ...p.reviews] } : p
        )
      );
      showToast('¡Gracias por dejar tu calificación!');
    },
    [showToast]
  );

  const addServiceRequest = useCallback(
    (req: Omit<ServiceRequest, 'id' | 'createdAt' | 'takenByIds'>) => {
      const newReq: ServiceRequest = {
        ...req,
        id: generateId('req'),
        createdAt: new Date().toISOString().slice(0, 10),
        takenByIds: [],
      };
      setRequests((prev) => [newReq, ...prev]);
      showToast('¡Tu pedido fue publicado! Hasta 3 profesionales de la zona podrán tomarlo.');
    },
    [showToast]
  );

  const takeServiceRequest = useCallback(
    (requestId: string, professionalId: string) => {
      setRequests((prev) =>
        prev.map((r) => {
          if (r.id !== requestId) return r;
          if (r.takenByIds.includes(professionalId) || r.takenByIds.length >= 3) return r;
          return { ...r, takenByIds: [...r.takenByIds, professionalId] };
        })
      );
      showToast('Tomaste este pedido. Ya podés contactar al cliente por WhatsApp.');
    },
    [showToast]
  );

  const suggestZone = useCallback(
    (zoneName: string, province: string, suggestedBy?: string) => {
      const suggestion: ZoneSuggestion = {
        id: generateId('sug'),
        zoneName: zoneName.trim(),
        province: province.trim(),
        suggestedBy: suggestedBy || 'Usuario',
        date: new Date().toISOString().slice(0, 10),
      };
      setZoneSuggestions((prev) => [suggestion, ...prev]);
      showToast(`¡Gracias! Recibimos tu sugerencia para sumar ${zoneName}.`);
    },
    [showToast]
  );

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => !prev);
  }, []);

  // Admin methods
  const updateAdminCredentials = useCallback(
    (username: string, password: string) => {
      const cleanUser = username.trim();
      if (!cleanUser || !password) return;
      setAdminCredentials({ username: cleanUser, password });
      showToast('Usuario y contraseña del administrador actualizados.');
    },
    [showToast]
  );

  const loginAdmin = useCallback(() => {
    setIsAdminAuthenticated(true);
    showToast('Acceso concedido al Panel de Administrador.');
  }, [showToast]);

  const logoutAdmin = useCallback(() => {
    setIsAdminAuthenticated(false);
    setRoute({ page: 'home' });
    showToast('Saliste del Panel de Administrador.', 'info');
  }, [showToast]);

  const toggleProfessionalVisibility = useCallback(
    (id: string) => {
      setProfessionals((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;
          const next = !p.visible;
          showToast(
            next
              ? `${p.firstName} ${p.lastName} ahora es visible en búsquedas públicas.`
              : `${p.firstName} ${p.lastName} fue ocultado de las búsquedas públicas.`,
            next ? 'success' : 'info'
          );
          return { ...p, visible: next };
        })
      );
    },
    [showToast]
  );

  const setProfessionalSubscriptionStatus = useCallback(
    (id: string, status: SubscriptionStatus) => {
      setProfessionals((prev) =>
        prev.map((p) => (p.id === id ? { ...p, subscriptionStatus: status } : p))
      );
      showToast(`Estado de pago actualizado a "${status}".`);
    },
    [showToast]
  );

  const toggleProfessionalTag = useCallback((id: string, tag: string) => {
    const cleanTag = tag.trim();
    if (!cleanTag || cleanTag.toLowerCase() === 'verificado') return;
    setProfessionals((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const exists = p.tags.includes(cleanTag);
        return {
          ...p,
          tags: exists ? p.tags.filter((t) => t !== cleanTag) : [...p.tags, cleanTag],
        };
      })
    );
  }, []);

  const sendAdminMessage = useCallback(
    (id: string, text: string) => {
      const clean = text.trim();
      if (!clean) return;
      setProfessionals((prev) =>
        prev.map((p) =>
          p.id === id
            ? {
                ...p,
                adminMessages: [
                  {
                    id: generateId('msg'),
                    text: clean,
                    date: new Date().toISOString().slice(0, 10),
                    read: false,
                  },
                  ...p.adminMessages,
                ],
              }
            : p
        )
      );
      showToast('Aviso interno enviado al Dashboard del profesional.');
    },
    [showToast]
  );

  const markAdminMessagesRead = useCallback((id: string) => {
    setProfessionals((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, adminMessages: p.adminMessages.map((m) => ({ ...m, read: true })) }
          : p
      )
    );
  }, []);

  const approvePremiumVerification = useCallback(
    (id: string) => {
      setProfessionals((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;
          if (!p.capDocument || p.subscriptionStatus !== 'Al día') return p;
          const nextTags = p.tags.includes('Verificado') ? p.tags : [...p.tags, 'Verificado'];
          return {
            ...p,
            verificationStatus: 'Verificado',
            capReviewNote: undefined,
            tags: nextTags,
            adminMessages: [
              {
                id: generateId('msg'),
                text: '¡Felicitaciones! Revisamos tu Certificado de Antecedentes Penales (CAP) y tu perfil ya cuenta con la insignia Verificado Premium con prioridad en las búsquedas.',
                date: new Date().toISOString().slice(0, 10),
                read: false,
              },
              ...p.adminMessages,
            ],
          };
        })
      );
      showToast('Profesional promovido a Verificado Premium.');
    },
    [showToast]
  );

  const rejectPremiumVerification = useCallback(
    (id: string, reason?: string) => {
      const note =
        reason?.trim() ||
        'No pudimos validar tu Certificado de Antecedentes Penales (CAP). Revisá que sea legible, esté vigente y volvé a subirlo desde tu panel.';
      setProfessionals((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;
          return {
            ...p,
            verificationStatus: 'Rechazado',
            capReviewNote: note,
            tags: p.tags.filter((t) => t !== 'Verificado'),
            adminMessages: [
              {
                id: generateId('msg'),
                text: `Revisión de CAP: ${note}`,
                date: new Date().toISOString().slice(0, 10),
                read: false,
              },
              ...p.adminMessages,
            ],
          };
        })
      );
      showToast('Se rechazó el CAP y se envió un aviso al profesional.', 'info');
    },
    [showToast]
  );

  const revokePremiumVerification = useCallback(
    (id: string) => {
      setProfessionals((prev) =>
        prev.map((p) =>
          p.id === id
            ? {
                ...p,
                verificationStatus: 'Pendiente',
                tags: p.tags.filter((t) => t !== 'Verificado'),
              }
            : p
        )
      );
      showToast('Se quitó la insignia Verificado Premium del perfil.', 'info');
    },
    [showToast]
  );

  const addCategory = useCallback(
    (name: string, description: string, iconName = 'Wrench', imageUrl?: string) => {
      const cleanName = name.trim();
      if (!cleanName) return;
      setCategories((prev) =>
        sortCategoriesAlpha([
          ...prev,
          {
            id: generateId('cat'),
            name: cleanName,
            description: description.trim(),
            iconName,
            ...(imageUrl ? { imageUrl } : {}),
          },
        ])
      );
      showToast(`Categoría "${cleanName}" agregada.`);
    },
    [showToast]
  );

  const updateCategory = useCallback(
    (id: string, name: string, description: string, imageUrl?: string) => {
      const cleanName = name.trim();
      if (!cleanName) return;
      setCategories((prev) => {
        const old = prev.find((c) => c.id === id);
        if (old && old.name !== cleanName) {
          setProfessionals((pros) =>
            pros.map((p) => ({
              ...p,
              categories: p.categories.map((cat) => (cat === old.name ? cleanName : cat)),
            }))
          );
        }
        return sortCategoriesAlpha(
          prev.map((c) => {
            if (c.id !== id) return c;
            const next: Category = {
              ...c,
              name: cleanName,
              description: description.trim(),
            };
            if (imageUrl) {
              next.imageUrl = imageUrl;
            } else {
              delete next.imageUrl;
            }
            return next;
          })
        );
      });
      showToast('Categoría actualizada.');
    },
    [showToast]
  );

  const deleteCategory = useCallback(
    (id: string) => {
      setCategories((prev) => prev.filter((c) => c.id !== id));
      showToast('Categoría eliminada.', 'info');
    },
    [showToast]
  );

  const addCity = useCallback(
    (name: string, province: string) => {
      const cleanName = name.trim();
      if (!cleanName) return;
      setCities((prev) => [
        ...prev,
        { id: generateId('city'), name: cleanName, province: province.trim() || 'Córdoba' },
      ]);
      showToast(`Ciudad "${cleanName}" agregada.`);
    },
    [showToast]
  );

  const updateCity = useCallback(
    (id: string, name: string, province: string) => {
      setCities((prev) => {
        const old = prev.find((c) => c.id === id);
        if (old && old.name !== name.trim()) {
          setProfessionals((pros) =>
            pros.map((p) => ({
              ...p,
              baseCity: p.baseCity === old.name ? name.trim() : p.baseCity,
              workingZones: p.workingZones.map((z) => (z === old.name ? name.trim() : z)),
            }))
          );
        }
        return prev.map((c) =>
          c.id === id ? { ...c, name: name.trim(), province: province.trim() } : c
        );
      });
      showToast('Ciudad actualizada.');
    },
    [showToast]
  );

  const deleteCity = useCallback(
    (id: string) => {
      setCities((prev) => prev.filter((c) => c.id !== id));
      showToast('Ciudad eliminada.', 'info');
    },
    [showToast]
  );

  const addPartnerBusiness = useCallback(
    (data: Omit<PartnerBusiness, 'id'>) => {
      const cleanName = data.name.trim();
      if (!cleanName) return;
      setPartnerBusinesses((prev) => [
        ...prev,
        {
          id: generateId('biz'),
          name: cleanName,
          rubro: data.rubro.trim(),
          city: data.city.trim(),
          address: data.address.trim(),
          phone: data.phone.trim(),
        },
      ]);
      showToast(`Negocio "${cleanName}" agregado al inicio.`);
    },
    [showToast]
  );

  const updatePartnerBusiness = useCallback(
    (id: string, data: Omit<PartnerBusiness, 'id'>) => {
      const cleanName = data.name.trim();
      if (!cleanName) return;
      setPartnerBusinesses((prev) =>
        prev.map((biz) =>
          biz.id === id
            ? {
                ...biz,
                name: cleanName,
                rubro: data.rubro.trim(),
                city: data.city.trim(),
                address: data.address.trim(),
                phone: data.phone.trim(),
              }
            : biz
        )
      );
      showToast('Negocio actualizado.');
    },
    [showToast]
  );

  const deletePartnerBusiness = useCallback(
    (id: string) => {
      setPartnerBusinesses((prev) => prev.filter((biz) => biz.id !== id));
      showToast('Negocio eliminado.', 'info');
    },
    [showToast]
  );

  const updateSubscriptionConfig = useCallback(
    (patch: Partial<SubscriptionConfig>) => {
      setSubscriptionConfig((prev) => ({ ...prev, ...patch }));
      showToast('Configuración de suscripción guardada.');
    },
    [showToast]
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
        professionals,
        categories,
        cities,
        requests,
        partnerBusinesses,
        subscriptionConfig,
        zoneSuggestions,
        currentProfessional,
        isAdminAuthenticated,
        registerProfessional,
        loginProfessional,
        loginWithGoogleSimulated,
        logoutProfessional,
        updateProfessional,
        deleteProfessionalAccount,
        addReview,
        addServiceRequest,
        takeServiceRequest,
        suggestZone,
        darkMode,
        toggleDarkMode,
        adminCredentials,
        updateAdminCredentials,
        loginAdmin,
        logoutAdmin,
        toggleProfessionalVisibility,
        setProfessionalSubscriptionStatus,
        toggleProfessionalTag,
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
