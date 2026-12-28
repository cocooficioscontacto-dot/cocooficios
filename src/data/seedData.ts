import {
  Category,
  City,
  PartnerBusiness,
  PaymentMethod,
  BudgetPolicy,
  Professional,
  ServiceRequest,
  SubscriptionConfig,
  DayKey,
} from '../types';

/**
 * =========================================================================
 * CREDENCIALES DEL PANEL DE ADMINISTRADOR
 * -------------------------------------------------------------------------
 * Editá estas constantes para cambiar el usuario y contraseña de acceso
 * al Panel de Administrador (accesible desde el candado en el footer).
 * =========================================================================
 */
export const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'coco2026',
};

export const BRAND_LOGO_URL = '/assets/aistudio/LOGO-COCO_c672a5fd.jpg';

export const HERO_IMAGE_URL = '/src/assets/images/hero_categories_collage_1798490820783.jpg';

export const TRADE_IMAGES = {
  masonry: '/src/assets/images/trade_masonry_1798318992433.jpg',
  plumbing: '/src/assets/images/trade_plumbing_1798318992083.jpg',
  electrical: '/src/assets/images/trade_electrical_1798318993055.jpg',
  carpentry: '/src/assets/images/trade_carpentry_1798318993037.jpg',
  painting: '/src/assets/images/trade_painting_1798318993505.jpg',
};

export const PAYMENT_METHODS_LIST: PaymentMethod[] = [
  'Efectivo',
  'Transferencia bancaria',
  'Billeteras virtuales (Mercado Pago / MODO)',
  'Tarjeta de crédito y débito',
];

export const BUDGET_POLICIES_LIST: BudgetPolicy[] = [
  'Presupuesto sin cargo',
  'Visita con cargo, se descuenta en caso de concretar trabajo',
  'Visita con cargo',
  'A convenir',
];

export const DAY_OPTIONS: { key: DayKey; label: string }[] = [
  { key: 'L', label: 'Lunes' },
  { key: 'M', label: 'Martes' },
  { key: 'X', label: 'Miércoles' },
  { key: 'J', label: 'Jueves' },
  { key: 'V', label: 'Viernes' },
  { key: 'S', label: 'Sábado' },
  { key: 'D', label: 'Domingo' },
];

export const SUGGESTED_TAGS = [
  'Destacado',
  'Verificado',
  'Promo Mes Gratis',
  'Recomendado',
];

export const DEFAULT_SUBSCRIPTION_CONFIG: SubscriptionConfig = {
  monthlyPrice: 10000,
  currency: 'ARS',
  cbu: '0000003100094827165032',
  alias: 'COCO.OFICIOS.OK',
  accountHolder: 'SANZ-MUR DESARROLLO — COCO OFICIOS',
  bankName: 'Mercado Pago / Banco Nación',
  adminWhatsapp: 'https://wa.link/u357il',
  dueWindowText: 'del 1 al 10 de cada mes',
};

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'cat-albanileria',
    name: 'Albañilería',
    description: 'Revoques, construcción, pisos, ampliaciones y arreglos.',
    iconName: 'BrickWall',
    imageUrl: TRADE_IMAGES.masonry,
  },
  {
    id: 'cat-calefaccion',
    name: 'Calefacción',
    description: 'Calefactores, calderas, estufas a leña y climatización.',
    iconName: 'Flame',
  },
  {
    id: 'cat-carpinteria',
    name: 'Carpintería y muebles',
    description: 'Muebles a medida, aberturas, restauración y colocación.',
    iconName: 'Hammer',
    imageUrl: TRADE_IMAGES.carpentry,
  },
  {
    id: 'cat-electricidad',
    name: 'Electricidad',
    description: 'Tableros, cableados, iluminación LED y urgencias.',
    iconName: 'Zap',
    imageUrl: TRADE_IMAGES.electrical,
  },
  {
    id: 'cat-fotografia',
    name: 'Fotografía',
    description: 'Eventos sociales, producto comercial, retratos y drone.',
    iconName: 'Camera',
  },
  {
    id: 'cat-gasista',
    name: 'Gasista',
    description: 'Instalaciones aprobadas, fugas, termotanques y cocinas.',
    iconName: 'Gauge',
  },
  {
    id: 'cat-jardineria',
    name: 'Jardinería',
    description: 'Corte de césped, poda, diseño de patios y riego.',
    iconName: 'Trees',
  },
  {
    id: 'cat-pintura',
    name: 'Pintura',
    description: 'Interiores, exteriores, impermeabilización y enduido.',
    iconName: 'PaintRoller',
    imageUrl: TRADE_IMAGES.painting,
  },
  {
    id: 'cat-plomeria',
    name: 'Plomería',
    description: 'Termofusión, pérdidas, griferías, tanques y desagües.',
    iconName: 'Droplets',
    imageUrl: TRADE_IMAGES.plumbing,
  },
  {
    id: 'cat-pc',
    name: 'Servicio técnico de PC y móviles',
    description: 'Reparación de notebooks, celulares, formateo y redes.',
    iconName: 'Laptop',
  },
];

export const INITIAL_CITIES: City[] = [
  { id: 'city-remoto', name: 'Remoto', province: 'Todo el país' },
  { id: 'city-cruz', name: 'Cruz del Eje', province: 'Córdoba' },
  { id: 'city-soto', name: 'Villa de Soto', province: 'Córdoba' },
  { id: 'city-san-marcos', name: 'San Marcos Sierras', province: 'Córdoba' },
  { id: 'city-dean-funes', name: 'Dean Funes', province: 'Córdoba' },
];

export const INITIAL_PROFESSIONALS: Professional[] = [
  {
    id: 'pro-juan-funes',
    email: 'juan.funes@correo.com',
    password: 'demo',
    firstName: 'Juan',
    lastName: 'Funes',
    phone: '3549521840',
    whatsapp: '5493549521840',
    businessName: 'Juan Funes — Albañilería y Obras',
    bio: 'Más de 14 años trabajando en construcción tradicional, revoques finos y gruesos, colocación de cerámicos, porcelanatos, ampliaciones y reparación de humedad. Trabajo prolijo, limpio y con presupuesto claro antes de arrancar. Base en Villa de Soto, pero me traslado seguido a Cruz del Eje y alrededores.',
    baseCity: 'Villa de Soto',
    workingZones: ['Villa de Soto', 'Cruz del Eje'],
    categories: ['Albañilería', 'Pintura'],
    profileImage: TRADE_IMAGES.masonry,
    gallery: [TRADE_IMAGES.masonry, TRADE_IMAGES.painting],
    address: '',
    schedules: [
      { id: 'sch-jf-1', days: ['L', 'M', 'X', 'J', 'V'], from: '08:00', to: '18:00' },
      { id: 'sch-jf-2', days: ['S'], from: '08:30', to: '13:00' },
    ],
    paymentMethods: [
      'Efectivo',
      'Transferencia bancaria',
      'Billeteras virtuales (Mercado Pago / MODO)',
    ],
    budgetPolicy: 'Presupuesto sin cargo',
    issuesInvoice: true,
    service24h: false,
    instagram: '@juanfunes.obras',
    facebook: 'Juan Funes Construcciones',
    visible: true,
    subscriptionStatus: 'Al día',
    tags: ['Destacado', 'Verificado'],
    adminMessages: [
      {
        id: 'msg-1',
        text: '¡Gracias por mantener tu perfil completo y tu cuota al día! Tu perfil figura destacado en Villa de Soto y Cruz del Eje.',
        date: '2026-12-05',
        read: false,
      },
    ],
    reviews: [
      {
        id: 'rev-1',
        authorName: 'Valeria Gómez',
        rating: 5,
        comment: 'Excelente trabajo en la ampliación de la galería en Cruz del Eje. Cumplió con el plazo y dejó todo impecable.',
        date: '2026-11-18',
        zone: 'Cruz del Eje',
      },
      {
        id: 'rev-2',
        authorName: 'Héctor Ferreyra',
        rating: 5,
        comment: 'Muy responsable y honesto con el presupuesto de materiales. Recomendable 100%.',
        date: '2026-10-29',
        zone: 'Villa de Soto',
      },
    ],
    registeredAt: '2026-09-12',
    reviewKeyword: 'OBRA2026',
    onboardingCompleted: true,
    alertsEnabled: true,
    verificationStatus: 'Verificado',
  },
  {
    id: 'pro-laura-mendoza',
    email: 'laura.electro@correo.com',
    password: 'demo',
    firstName: 'Laura',
    lastName: 'Mendoza',
    phone: '3549463912',
    whatsapp: '5493549463912',
    businessName: 'LM Electricidad Residencial',
    bio: 'Electricista matriculada especializada en tableros seguros, disyuntores, cableado completo de obra nueva, colocación de luminarias y puesta a tierra. Atención de urgencias domiciliarias en Cruz del Eje y San Marcos Sierras.',
    baseCity: 'Cruz del Eje',
    workingZones: ['Cruz del Eje', 'San Marcos Sierras', 'Villa de Soto'],
    categories: ['Electricidad'],
    profileImage: TRADE_IMAGES.electrical,
    gallery: [TRADE_IMAGES.electrical],
    address: 'Av. Eva Perón 412, Cruz del Eje',
    schedules: [
      { id: 'sch-lm-1', days: ['L', 'M', 'X', 'J', 'V', 'S'], from: '08:00', to: '20:00' },
    ],
    paymentMethods: [
      'Efectivo',
      'Transferencia bancaria',
      'Billeteras virtuales (Mercado Pago / MODO)',
      'Tarjeta de crédito y débito',
    ],
    budgetPolicy: 'Visita con cargo, se descuenta en caso de concretar trabajo',
    issuesInvoice: true,
    service24h: true,
    instagram: '@lmelectricidad.ok',
    facebook: '',
    visible: true,
    subscriptionStatus: 'Al día',
    tags: ['Verificado', 'Recomendado'],
    adminMessages: [],
    reviews: [
      {
        id: 'rev-3',
        authorName: 'Marcelo Quiroga',
        rating: 5,
        comment: 'Me salvó un sábado a la noche cuando saltó la térmica. Prolija y muy clara para explicar el problema.',
        date: '2026-12-01',
        zone: 'Cruz del Eje',
      },
    ],
    registeredAt: '2026-10-03',
    reviewKeyword: 'LUZ2026',
    onboardingCompleted: true,
    alertsEnabled: true,
    verificationStatus: 'Verificado',
  },
  {
    id: 'pro-diego-silva',
    email: 'diego.plomeria@correo.com',
    password: 'demo',
    firstName: 'Diego',
    lastName: 'Silva',
    phone: '3521489201',
    whatsapp: '5493521489201',
    businessName: 'Plomería y Gas Norte Cordobés',
    bio: 'Instalación de agua fría/caliente en termofusión, cambio de griferías, limpieza de tanques, bombas presurizadoras y matriculado en gas natural y envasado. Llegamos con todas las herramientas para resolver en el día.',
    baseCity: 'Dean Funes',
    workingZones: ['Dean Funes', 'Cruz del Eje'],
    categories: ['Plomería', 'Gasista', 'Calefacción'],
    profileImage: TRADE_IMAGES.plumbing,
    gallery: [TRADE_IMAGES.plumbing],
    address: '',
    schedules: [
      { id: 'sch-ds-1', days: ['L', 'M', 'X', 'J', 'V'], from: '07:30', to: '19:30' },
    ],
    paymentMethods: ['Efectivo', 'Transferencia bancaria', 'Billeteras virtuales (Mercado Pago / MODO)'],
    budgetPolicy: 'Visita con cargo, se descuenta en caso de concretar trabajo',
    issuesInvoice: false,
    service24h: true,
    instagram: '@diegosilva.sanitarios',
    facebook: 'Diego Silva Plomería y Gas',
    visible: true,
    subscriptionStatus: 'Mes gratis activo',
    tags: ['Promo Mes Gratis'],
    adminMessages: [],
    reviews: [
      {
        id: 'rev-4',
        authorName: 'Lucía Pereyra',
        rating: 4,
        comment: 'Muy buen trabajo con una pérdida complicada bajo la mesada. Puntual y prolijo.',
        date: '2026-11-27',
        zone: 'Dean Funes',
      },
    ],
    registeredAt: '2026-12-08',
    reviewKeyword: 'AGUA2026',
    onboardingCompleted: true,
    alertsEnabled: false,
    verificationStatus: 'Pendiente',
  },
  {
    id: 'pro-clara-toledo',
    email: 'clara.maderas@correo.com',
    password: 'demo',
    firstName: 'Clara',
    lastName: 'Toledo',
    phone: '3549630415',
    whatsapp: '5493549630415',
    businessName: 'Taller Toledo — Carpintería a medida',
    bio: 'Diseñamos y fabricamos muebles de cocina, placares, mesas en madera maciza y aberturas restauradas. También hacemos arreglos a domicilio de puertas, cajones y bisagras. Presupuestos detallados por WhatsApp.',
    baseCity: 'San Marcos Sierras',
    workingZones: ['San Marcos Sierras', 'Cruz del Eje', 'Villa de Soto'],
    categories: ['Carpintería y muebles'],
    profileImage: TRADE_IMAGES.carpentry,
    gallery: [TRADE_IMAGES.carpentry],
    address: 'Calle Libertad 180, San Marcos Sierras',
    schedules: [
      { id: 'sch-ct-1', days: ['L', 'M', 'X', 'J', 'V'], from: '09:00', to: '17:00' },
    ],
    paymentMethods: ['Efectivo', 'Transferencia bancaria'],
    budgetPolicy: 'A convenir',
    issuesInvoice: true,
    service24h: false,
    instagram: '@taller.toledo',
    facebook: 'Taller Toledo Carpintería',
    visible: true,
    subscriptionStatus: 'Al día',
    tags: ['Destacado'],
    adminMessages: [],
    reviews: [
      {
        id: 'rev-5',
        authorName: 'Soledad Nieva',
        rating: 5,
        comment: 'Nos hizo toda la mesada y alacenas de madera. Una terminación hermosa, súper cuidadosa con cada detalle.',
        date: '2026-11-12',
        zone: 'San Marcos Sierras',
      },
    ],
    registeredAt: '2026-10-21',
    reviewKeyword: 'MADERA2026',
    onboardingCompleted: true,
    alertsEnabled: true,
    verificationStatus: 'Verificado',
  },
  {
    id: 'pro-martin-rios',
    email: 'martin.pc@correo.com',
    password: 'demo',
    firstName: 'Martín',
    lastName: 'Ríos',
    phone: '3549558120',
    whatsapp: '5493549558120',
    businessName: 'MR Soporte Técnico PC y Celulares',
    bio: 'Optimización y formateo de computadoras, cambio de discos SSD, reparación de pantallas de celulares y soporte remoto de software, instalación de impresoras y redes Wi-Fi hogareñas.',
    baseCity: 'Cruz del Eje',
    workingZones: ['Remoto', 'Cruz del Eje', 'Villa de Soto'],
    categories: ['Servicio técnico de PC y móviles'],
    profileImage: undefined,
    gallery: [],
    address: 'San Martín 825, Cruz del Eje',
    schedules: [
      { id: 'sch-mr-1', days: ['L', 'M', 'X', 'J', 'V'], from: '09:30', to: '13:00' },
      { id: 'sch-mr-2', days: ['L', 'M', 'X', 'J', 'V'], from: '16:30', to: '20:30' },
    ],
    paymentMethods: ['Efectivo', 'Transferencia bancaria', 'Billeteras virtuales (Mercado Pago / MODO)'],
    budgetPolicy: 'Presupuesto sin cargo',
    issuesInvoice: false,
    service24h: false,
    instagram: '@mrsoporte.cde',
    facebook: '',
    visible: false, // Oculto de ejemplo para probar el toggle desde el Admin
    subscriptionStatus: 'Pendiente',
    tags: [],
    adminMessages: [
      {
        id: 'msg-mr-1',
        text: 'Tu visibilidad está pausada temporalmente por cuota pendiente. Enviá tu comprobante por WhatsApp para reactivar tu perfil.',
        date: '2026-12-12',
        read: false,
      },
    ],
    reviews: [],
    registeredAt: '2026-09-30',
    reviewKeyword: 'PC2026',
    onboardingCompleted: true,
    alertsEnabled: false,
    verificationStatus: 'Pendiente',
  },
];

export const INITIAL_REQUESTS: ServiceRequest[] = [];

export const INITIAL_PARTNER_BUSINESSES: PartnerBusiness[] = [
  {
    id: 'biz-1',
    name: 'Ferretería El Tornillo',
    rubro: 'Ferretería y Bulonería',
    city: 'Cruz del Eje',
    address: 'Av. Sarmiento 610',
    phone: '3549-423110',
  },
  {
    id: 'biz-2',
    name: 'Corralón Don Pedro',
    rubro: 'Materiales de Construcción',
    city: 'Villa de Soto',
    address: 'Ruta 38 Km 122',
    phone: '3549-480245',
  },
  {
    id: 'biz-3',
    name: 'Pinturería Colores del Norte',
    rubro: 'Pinturas y Revestimientos',
    city: 'Dean Funes',
    address: 'España 318',
    phone: '3521-421088',
  },
  {
    id: 'biz-4',
    name: 'Casa Luz Electricidad',
    rubro: 'Insumos Eléctricos',
    city: 'San Marcos Sierras',
    address: 'Sarmiento 205',
    phone: '3549-496134',
  },
];
