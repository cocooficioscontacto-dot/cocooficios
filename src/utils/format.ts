import {
  Wrench,
  Hammer,
  Drill,
  Pickaxe,
  Axe,
  Ruler,
  HardHat,
  BrickWall,
  Home,
  Building2,
  Warehouse,
  Factory,
  DoorOpen,
  Fence,
  Droplets,
  Waves,
  ShowerHead,
  Bath,
  Zap,
  Lightbulb,
  Plug,
  Sun,
  Flame,
  Thermometer,
  Snowflake,
  Wind,
  Fan,
  PaintRoller,
  Paintbrush,
  Palette,
  PenTool,
  Layers,
  Shield,
  ShieldCheck,
  KeyRound,
  Lock,
  Bell,
  Camera,
  Video,
  Volume2,
  Music,
  Mic,
  Tv,
  Laptop,
  Monitor,
  Smartphone,
  Wifi,
  Cpu,
  Printer,
  Car,
  Bike,
  Truck,
  Package,
  MapPin,
  Gauge,
  Settings,
  Cog,
  Scissors,
  Sparkles,
  SprayCan,
  Bug,
  Trees,
  Flower2,
  Leaf,
  Sprout,
  Shovel,
  Tractor,
  UtensilsCrossed,
  ChefHat,
  Cake,
  Coffee,
  Shirt,
  ShoppingBag,
  HeartPulse,
  Stethoscope,
  Activity,
  Dumbbell,
  Baby,
  Users,
  HandHelping,
  Briefcase,
  Scale,
  Calculator,
  FileText,
  GraduationCap,
  BookOpen,
  Languages,
  Clock,
  Gem,
  Glasses,
  PawPrint,
  Sofa,
  BedDouble,
  Lamp,
  Store,
  Headphones,
  Megaphone,
  Award,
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

export function formatExternalUrl(raw?: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed || /\s/.test(trimmed)) return '';
  const hasScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed);
  if (hasScheme && !/^https?:\/\//i.test(trimmed)) {
    return '';
  }
  const candidate = hasScheme ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
    if (!parsed.hostname || !parsed.hostname.includes('.')) return '';
    return parsed.href;
  } catch {
    return '';
  }
}

export function formatWebsiteDisplay(raw?: string): string {
  const safe = formatExternalUrl(raw);
  if (!safe) return '';
  return safe
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/$/, '');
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

export interface CategoryIconOption {
  name: string;
  label: string;
  keywords: string;
  icon: LucideIcon;
}

export const CATEGORY_ICON_OPTIONS: CategoryIconOption[] = [
  // Construcción, albañilería y hogar
  { name: 'Wrench', label: 'Oficios / Herramienta', keywords: 'llave herramienta arreglo mantenimiento general', icon: Wrench },
  { name: 'Hammer', label: 'Carpintería', keywords: 'martillo madera muebles aberturas ebanista', icon: Hammer },
  { name: 'Drill', label: 'Instalaciones / Taladro', keywords: 'agujereadora colocacion armado montaje', icon: Drill },
  { name: 'BrickWall', label: 'Albañilería', keywords: 'ladrillo construccion obra revoque pisos ceramica durlock', icon: BrickWall },
  { name: 'HardHat', label: 'Construcción / Obra', keywords: 'casco arquitecto maestro mayor seguridad obra', icon: HardHat },
  { name: 'Ruler', label: 'Medición / Planos', keywords: 'regla arquitectura planos diseno tecnico', icon: Ruler },
  { name: 'Home', label: 'Techista / Hogar', keywords: 'casa techo goteras impermeabilizacion zingueria', icon: Home },
  { name: 'DoorOpen', label: 'Aberturas / Portones', keywords: 'puerta ventana aluminio carpinteria metalica', icon: DoorOpen },
  { name: 'Fence', label: 'Cercos / Alambrados', keywords: 'reja perimetro medianera herreria', icon: Fence },
  { name: 'Building2', label: 'Edificios / Consorcio', keywords: 'inmobiliaria administracion propiedad', icon: Building2 },
  { name: 'Warehouse', label: 'Galpones / Depósito', keywords: 'logistica guardado estructura metalica', icon: Warehouse },
  { name: 'Factory', label: 'Industrial / Tornería', keywords: 'fabrica maquina metalurgia produccion', icon: Factory },
  { name: 'Pickaxe', label: 'Excavación / Pozo', keywords: 'zanja movimiento suelo demolicion', icon: Pickaxe },
  { name: 'Axe', label: 'Leña / Poda pesada', keywords: 'hacha arbol tronco madera', icon: Axe },

  // Agua, gas, electricidad y clima
  { name: 'Droplets', label: 'Plomería / Agua', keywords: 'agua cano griferia sanitarios destapacion bomba', icon: Droplets },
  { name: 'ShowerHead', label: 'Baños / Sanitarios', keywords: 'ducha griferia instalacion sanitaria', icon: ShowerHead },
  { name: 'Bath', label: 'Hidromasaje / Bañeras', keywords: 'bano losa sanitaria arreglos', icon: Bath },
  { name: 'Waves', label: 'Piletas / Piscinas', keywords: 'agua natatorio limpiafondo cloro', icon: Waves },
  { name: 'Zap', label: 'Electricidad', keywords: 'electricista luz tablero cables corto', icon: Zap },
  { name: 'Lightbulb', label: 'Iluminación', keywords: 'lampara led instalacion electrica', icon: Lightbulb },
  { name: 'Plug', label: 'Enchufes / Tableros', keywords: 'corriente toma energia cableado', icon: Plug },
  { name: 'Sun', label: 'Energía solar / Termotanques', keywords: 'paneles solares renovable luz', icon: Sun },
  { name: 'Flame', label: 'Gasista / Calefacción', keywords: 'gas estufa calefon caldera termotanque', icon: Flame },
  { name: 'Thermometer', label: 'Climatización', keywords: 'temperatura frio calor caldera', icon: Thermometer },
  { name: 'Snowflake', label: 'Refrigeración / Aire', keywords: 'aire acondicionado split heladera freezer', icon: Snowflake },
  { name: 'Wind', label: 'Ventilación / Conductos', keywords: 'extractor aireacion ventilador', icon: Wind },
  { name: 'Fan', label: 'Ventiladores / Service', keywords: 'ventilador techo turbina clima', icon: Fan },

  // Pintura, vidrio, diseño y decoración
  { name: 'PaintRoller', label: 'Pintura', keywords: 'pintor rodillo pared latex interior exterior', icon: PaintRoller },
  { name: 'Paintbrush', label: 'Barniz / Empapelado', keywords: 'pincel laca terminaciones arte', icon: Paintbrush },
  { name: 'Palette', label: 'Diseño gráfico', keywords: 'logo branding colores redes marketing', icon: Palette },
  { name: 'PenTool', label: 'Ilustración / Tatuajes', keywords: 'dibujo grafica vector tatuaje arte', icon: PenTool },
  { name: 'Layers', label: 'Vidriería / Cerramientos', keywords: 'vidrio espejo blindex aluminio', icon: Layers },
  { name: 'Sofa', label: 'Tapicería / Sillones', keywords: 'muebles telas restauracion livings', icon: Sofa },
  { name: 'BedDouble', label: 'Hotelería / Dormitorios', keywords: 'colchones cama blancos muebles', icon: BedDouble },
  { name: 'Lamp', label: 'Decoración / Interiores', keywords: 'ambientacion iluminacion decoradora', icon: Lamp },

  // Seguridad, herrería y cerrajería
  { name: 'Shield', label: 'Herrería / Soldadura', keywords: 'hierro porton reja soldador metal', icon: Shield },
  { name: 'ShieldCheck', label: 'Seguridad / Alarmas', keywords: 'vigilancia monitoreo camaras cctv', icon: ShieldCheck },
  { name: 'KeyRound', label: 'Cerrajería', keywords: 'llave cerradura puerta auto copia', icon: KeyRound },
  { name: 'Lock', label: 'Cajas fuertes / Traba', keywords: 'seguridad cerradura digital', icon: Lock },
  { name: 'Bell', label: 'Porteros / Timbres', keywords: 'portero electrico alarma aviso', icon: Bell },

  // Tecnología, audio, foto y video
  { name: 'Laptop', label: 'Informática / PC', keywords: 'computadora notebook sistemas soporte web software', icon: Laptop },
  { name: 'Monitor', label: 'Reparación TV / Pantallas', keywords: 'monitor computadora tecnico pantalla', icon: Monitor },
  { name: 'Smartphone', label: 'Celulares / Tablets', keywords: 'telefono movil pantalla bateria modulo', icon: Smartphone },
  { name: 'Wifi', label: 'Redes / Internet', keywords: 'router cableado antena fibra conectividad', icon: Wifi },
  { name: 'Cpu', label: 'Electrónica / Placas', keywords: 'plaqueta tecnico microelectronica reparacion', icon: Cpu },
  { name: 'Printer', label: 'Impresiones / Gráfica', keywords: 'impresora fotocopia carteleria plotteo', icon: Printer },
  { name: 'Tv', label: 'Televisores / Antenas', keywords: 'directv smart tv instalacion soporte', icon: Tv },
  { name: 'Camera', label: 'Fotografía', keywords: 'foto sesion eventos camara estudio', icon: Camera },
  { name: 'Video', label: 'Video / Filmación', keywords: 'audiovisual edicion dron eventos', icon: Video },
  { name: 'Volume2', label: 'Sonido / DJ', keywords: 'audio parlantes amplificador fiesta evento', icon: Volume2 },
  { name: 'Music', label: 'Música / Clases', keywords: 'instrumento banda shows profesor', icon: Music },
  { name: 'Mic', label: 'Locución / Animación', keywords: 'microfono eventos radio podcast', icon: Mic },
  { name: 'Headphones', label: 'Atención / Soporte', keywords: 'call center asistencia remoto', icon: Headphones },

  // Vehículos, fletes y logística
  { name: 'Car', label: 'Mecánica / Autos', keywords: 'taller automotor frenos chapa pintura gomer', icon: Car },
  { name: 'Bike', label: 'Bicicletería / Motos', keywords: 'bici moto reparto arreglos', icon: Bike },
  { name: 'Truck', label: 'Fletes / Mudanzas', keywords: 'transporte camioneta envio reparto', icon: Truck },
  { name: 'Package', label: 'Cadetería / Encomiendas', keywords: 'paquete mensajeria delivery comisionista', icon: Package },
  { name: 'MapPin', label: 'Traslados / Remís', keywords: 'viaje ubicacion guia chofer', icon: MapPin },
  { name: 'Gauge', label: 'Electrodomésticos / Service', keywords: 'lavarropas microondas tablero medidor reparacion', icon: Gauge },
  { name: 'Settings', label: 'Mantenimiento técnico', keywords: 'service ajuste calibracion engranaje', icon: Settings },
  { name: 'Cog', label: 'Maquinaria / Motores', keywords: 'motor bomba mecanica industrial', icon: Cog },

  // Jardín, campo, limpieza y plagas
  { name: 'Trees', label: 'Jardinería / Parques', keywords: 'cesped poda paisajismo huerta verde', icon: Trees },
  { name: 'Flower2', label: 'Vivero / Florería', keywords: 'plantas flores macetas decoracion', icon: Flower2 },
  { name: 'Leaf', label: 'Desmalezado / Espacios verdes', keywords: 'patio hojas ecologia mantenimiento', icon: Leaf },
  { name: 'Sprout', label: 'Huerta / Riego', keywords: 'siembra cultivo goteo jardin', icon: Sprout },
  { name: 'Shovel', label: 'Pala / Jardín', keywords: 'tierra pozo cantero trabajo rural', icon: Shovel },
  { name: 'Tractor', label: 'Agro / Campo', keywords: 'rural campo maquinaria rural', icon: Tractor },
  { name: 'Sparkles', label: 'Limpieza / Desinfección', keywords: 'hogar oficina vidrios lavadero alfombra', icon: Sparkles },
  { name: 'SprayCan', label: 'Fumigación / Sanitización', keywords: 'control plagas desinfeccion pintura aerosol', icon: SprayCan },
  { name: 'Bug', label: 'Control de plagas', keywords: 'insectos cucarachas desratizacion hormigas', icon: Bug },

  // Estética, moda, gastronomía y mascotas
  { name: 'Scissors', label: 'Peluquería / Barbería', keywords: 'corte cabello estetica unas depilacion belleza', icon: Scissors },
  { name: 'Gem', label: 'Estética / Joyería', keywords: 'belleza joyas relojes diseno manicure', icon: Gem },
  { name: 'Shirt', label: 'Costura / Modista', keywords: 'ropa arreglos sastre confeccion bordado lavanderia', icon: Shirt },
  { name: 'ShoppingBag', label: 'Comercio / Encargos', keywords: 'compras tienda indumentaria ventas', icon: ShoppingBag },
  { name: 'UtensilsCrossed', label: 'Gastronomía / Catering', keywords: 'comida cocina viandas mozo parrillero chef', icon: UtensilsCrossed },
  { name: 'ChefHat', label: 'Chef / Eventos', keywords: 'cocinero banquetes servicio gastronómico', icon: ChefHat },
  { name: 'Cake', label: 'Pastelería / Repostería', keywords: 'tortas panaderia mesas dulces', icon: Cake },
  { name: 'Coffee', label: 'Cafetería / Barras', keywords: 'cafe tragos evento desayuno', icon: Coffee },
  { name: 'PawPrint', label: 'Mascotas / Veterinaria', keywords: 'perro gato paseador peluqueria canina cuidado', icon: PawPrint },

  // Salud, bienestar, educación y profesionales
  { name: 'HeartPulse', label: 'Salud / Enfermería', keywords: 'enfermera kinesiologia masajes podologia terapia', icon: HeartPulse },
  { name: 'Stethoscope', label: 'Medicina / Consultorio', keywords: 'medico clinica salud control', icon: Stethoscope },
  { name: 'Activity', label: 'Rehabilitación / Fisio', keywords: 'salud movimiento kinesiologo', icon: Activity },
  { name: 'Dumbbell', label: 'Entrenador / Fitness', keywords: 'gimnasio deportes personal trainer', icon: Dumbbell },
  { name: 'Glasses', label: 'Óptica / Lectura', keywords: 'anteojos vista laboratorio optico', icon: Glasses },
  { name: 'Baby', label: 'Niñeras / Cuidado infantil', keywords: 'bebes chicos maternal jardin', icon: Baby },
  { name: 'HandHelping', label: 'Acompañante / Adultos mayores', keywords: 'cuidado personas ayuda asistencia', icon: HandHelping },
  { name: 'Users', label: 'Equipos / Recursos', keywords: 'personal eventos grupo organizacion', icon: Users },
  { name: 'GraduationCap', label: 'Clases / Educación', keywords: 'profesor apoyo escolar tutor curso capacitacion', icon: GraduationCap },
  { name: 'BookOpen', label: 'Lectura / Apoyo escolar', keywords: 'estudio biblioteca clases particulares', icon: BookOpen },
  { name: 'Languages', label: 'Idiomas / Traducción', keywords: 'ingles traductor interprete clases', icon: Languages },
  { name: 'Briefcase', label: 'Gestoría / Administración', keywords: 'tramites seguros oficina inmobiliaria negocios', icon: Briefcase },
  { name: 'Scale', label: 'Abogacía / Legal', keywords: 'abogado escribania asesoramiento juridico', icon: Scale },
  { name: 'Calculator', label: 'Contabilidad / Finanzas', keywords: 'contador impuestos afip liquidacion', icon: Calculator },
  { name: 'FileText', label: 'Documentación / Redacción', keywords: 'papeles certificados cv tramites', icon: FileText },
  { name: 'Megaphone', label: 'Publicidad / Marketing', keywords: 'promocion prensa anuncios community', icon: Megaphone },
  { name: 'Store', label: 'Local / Atención comercial', keywords: 'negocio comercio ferreteria ventas', icon: Store },
  { name: 'Clock', label: 'Urgencias 24 hs / Relojería', keywords: 'guardia rapidez horario reloj', icon: Clock },
  { name: 'Award', label: 'Certificados / Calidad', keywords: 'garantia premiado especialista', icon: Award },
];

const CATEGORY_ICON_MAP: Record<string, LucideIcon> = CATEGORY_ICON_OPTIONS.reduce(
  (acc, opt) => {
    acc[opt.name] = opt.icon;
    return acc;
  },
  {} as Record<string, LucideIcon>
);

const CATEGORY_ICON_LABELS: Record<string, string> = CATEGORY_ICON_OPTIONS.reduce(
  (acc, opt) => {
    acc[opt.name] = opt.label;
    return acc;
  },
  {} as Record<string, string>
);

export function isValidCategoryIconName(iconName?: string): boolean {
  return Boolean(iconName && Object.prototype.hasOwnProperty.call(CATEGORY_ICON_MAP, iconName));
}

export function getCategoryIconLabel(iconName?: string): string {
  if (iconName && CATEGORY_ICON_LABELS[iconName]) {
    return CATEGORY_ICON_LABELS[iconName];
  }
  return 'Oficios / Herramienta';
}

export function getCategoryIcon(iconName?: string, categoryName?: string): LucideIcon {
  // Prioridad absoluta al ícono elegido manualmente por el administrador
  if (iconName && CATEGORY_ICON_MAP[iconName]) {
    return CATEGORY_ICON_MAP[iconName];
  }
  // Respaldo solo si la categoría no tiene un ícono válido guardado
  const matchedName = categoryName ? suggestCategoryIconName(categoryName) : 'Wrench';
  return CATEGORY_ICON_MAP[matchedName] || Wrench;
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
  subscriptionStatus?: string;
  hasCapDocument?: boolean;
  capDocument?: { dataUrl?: string };
}): boolean {
  return (
    pro.verificationStatus === 'Verificado' &&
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

