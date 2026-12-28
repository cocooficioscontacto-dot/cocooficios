import { useState, useEffect } from 'react';
import {
  Lock,
  LogOut,
  Eye,
  EyeOff,
  MessageCircle,
  Send,
  Tag,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  ArrowLeft,
  AlertCircle,
  Upload,
  Image as ImageIcon,
  Settings,
  BarChart3,
  CreditCard,
  ShieldCheck,
  Store,
  FileText,
  Database,
  Clock,
  Mail,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PRIMARY_ADMIN_EMAIL } from '../lib/firebase';
import { SUGGESTED_TAGS } from '../data/seedData';
import { SubscriptionStatus } from '../types';
import {
  buildWhatsappUrl,
  buildTrialExpiredMailtoUrl,
  formatARS,
  formatDateES,
  getCategoryIcon,
  getFreeTrialStatus,
  isPremiumVerified,
  readImageAsDataUrl,
} from '../utils/format';
import { AdminAnalyticsCharts } from './AdminAnalyticsCharts';
import {
  VerifiedPremiumBadge,
  StandardProfileBadge,
} from './VerificationBadge';
import { CapPreviewModal } from './CapPreviewModal';

function CategoryImagePicker({
  imageUrl,
  onChange,
  iconName,
}: {
  imageUrl?: string;
  onChange: (next?: string) => void;
  iconName?: string;
}) {
  const { showToast } = useApp();
  const FallbackIcon = getCategoryIcon(iconName);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageAsDataUrl(file, 800);
      onChange(dataUrl);
      showToast('Imagen cargada. Guardá la categoría para aplicar el cambio.', 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'No se pudo cargar la imagen.', 'error');
    }
    e.target.value = '';
  };

  return (
    <div className="flex flex-wrap items-center gap-3.5">
      <div className="w-24 aspect-[4/3] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 overflow-hidden flex items-center justify-center shrink-0">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt="Vista previa de categoría"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-[#eef2fc] dark:bg-slate-800 flex items-center justify-center text-[#2042a3] dark:text-blue-400">
            {iconName ? (
              <FallbackIcon className="w-6 h-6" />
            ) : (
              <ImageIcon className="w-6 h-6 opacity-70" />
            )}
          </div>
        )}
      </div>

      <div className="space-y-1.5 min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#eef2fc] dark:bg-slate-800 text-[#2042a3] dark:text-blue-400 text-xs font-bold hover:bg-[#dfe7f9] dark:hover:bg-slate-700 cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5" />
            <span>{imageUrl ? 'Reemplazar imagen' : 'Subir imagen'}</span>
            <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
          </label>
          {imageUrl && (
            <button
              type="button"
              onClick={() => onChange(undefined)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 dark:border-red-900 bg-white dark:bg-slate-900 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Eliminar imagen</span>
            </button>
          )}
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          JPG, PNG o WebP (máx. 5 MB). Formato recomendado 4:3. Si no cargás imagen, se muestra un ícono.
        </p>
      </div>
    </div>
  );
}

export function AdminView() {
  const {
    isAdminAuthenticated,
    authUser,
    isDatabaseSeeded,
    isSeeding,
    seedInitialDataToCloud,
    loginWithGoogle,
    logoutAdmin,
    loadCapDocument,
    navigate,
    professionals,
    categories,
    cities,
    partnerBusinesses,
    zoneSuggestions,
    subscriptionConfig,
    toggleProfessionalVisibility,
    setProfessionalSubscriptionStatus,
    toggleProfessionalTag,
    sendAdminMessage,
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
    showToast,
  } = useApp();

  // Tabs del panel principal y vista de configuración (engranaje)
  const [activeTab, setActiveTab] = useState<'pros' | 'taxonomy' | 'partners' | 'settings'>('pros');
  const [settingsTab, setSettingsTab] = useState<'charts' | 'subscription' | 'security'>('charts');
  const [proFilter, setProFilter] = useState('');
  const [loadingCapId, setLoadingCapId] = useState<string | null>(null);

  // Modal mensaje interno
  const [messageTargetId, setMessageTargetId] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');

  // Modal etiquetas
  const [tagTargetId, setTagTargetId] = useState<string | null>(null);
  const [customTag, setCustomTag] = useState('');

  // Modal vista previa CAP
  const [capTargetId, setCapTargetId] = useState<string | null>(null);

  // Form categorías
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatImage, setNewCatImage] = useState<string | undefined>(undefined);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editCatName, setEditCatName] = useState('');
  const [editCatDesc, setEditCatDesc] = useState('');
  const [editCatImage, setEditCatImage] = useState<string | undefined>(undefined);

  // Form ciudades
  const [newCityName, setNewCityName] = useState('');
  const [newCityProv, setNewCityProv] = useState('Córdoba');
  const [editingCityId, setEditingCityId] = useState<string | null>(null);
  const [editCityName, setEditCityName] = useState('');
  const [editCityProv, setEditCityProv] = useState('');

  // Form negocios adheridos (carteles del inicio)
  const [newBizName, setNewBizName] = useState('');
  const [newBizRubro, setNewBizRubro] = useState('');
  const [newBizAddress, setNewBizAddress] = useState('');
  const [newBizCity, setNewBizCity] = useState('');
  const [newBizPhone, setNewBizPhone] = useState('');
  const [editingBizId, setEditingBizId] = useState<string | null>(null);
  const [editBizName, setEditBizName] = useState('');
  const [editBizRubro, setEditBizRubro] = useState('');
  const [editBizAddress, setEditBizAddress] = useState('');
  const [editBizCity, setEditBizCity] = useState('');
  const [editBizPhone, setEditBizPhone] = useState('');

  // Form suscripción
  const [price, setPrice] = useState(String(subscriptionConfig.monthlyPrice));
  const [cbu, setCbu] = useState(subscriptionConfig.cbu);
  const [alias, setAlias] = useState(subscriptionConfig.alias);
  const [bankName, setBankName] = useState(subscriptionConfig.bankName);
  const [accountHolder, setAccountHolder] = useState(subscriptionConfig.accountHolder);
  const [adminWa, setAdminWa] = useState(subscriptionConfig.adminWhatsapp);
  const [dueWindow, setDueWindow] = useState(subscriptionConfig.dueWindowText);

  useEffect(() => {
    setPrice(String(subscriptionConfig.monthlyPrice));
    setCbu(subscriptionConfig.cbu);
    setAlias(subscriptionConfig.alias);
    setBankName(subscriptionConfig.bankName);
    setAccountHolder(subscriptionConfig.accountHolder);
    setAdminWa(subscriptionConfig.adminWhatsapp);
    setDueWindow(subscriptionConfig.dueWindowText);
  }, [subscriptionConfig]);

  if (!isAdminAuthenticated) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 animate-fade-in">
        <button
          type="button"
          onClick={() => navigate({ page: 'home' })}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2042a3] dark:hover:text-blue-400 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al sitio</span>
        </button>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-7 shadow-lg space-y-5">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#eef2fc] dark:bg-slate-800 text-[#2042a3] dark:text-blue-400 flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Acceso restringido
            </h1>
          </div>

          <button
            type="button"
            onClick={() => void loginWithGoogle('admin')}
            className="w-full h-12 px-4 rounded-xl bg-[#2042a3] hover:bg-[#17317c] text-white font-bold text-sm flex items-center justify-center gap-3 transition-colors shadow-sm"
          >
            <svg className="w-5 h-5 bg-white rounded-full p-0.5" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span>Continuar con Google</span>
          </button>
        </div>
      </div>
    );
  }

  const visibleCount = professionals.filter((p) => p.visible).length;
  const filteredPros = professionals.filter((p) => {
    const q = proFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      `${p.firstName} ${p.lastName}`.toLowerCase().includes(q) ||
      p.businessName.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q) ||
      p.categories.some((c) => c.toLowerCase().includes(q)) ||
      p.workingZones.some((z) => z.toLowerCase().includes(q))
    );
  });

  const messageTarget = professionals.find((p) => p.id === messageTargetId) || null;
  const tagTarget = professionals.find((p) => p.id === tagTargetId) || null;
  const capTarget = professionals.find((p) => p.id === capTargetId) || null;

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageTarget || !messageText.trim()) return;
    sendAdminMessage(messageTarget.id, messageText);
    setMessageText('');
    setMessageTargetId(null);
  };

  const handleSaveSubscription = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Math.max(0, Number(price) || 10000);
    updateSubscriptionConfig({
      monthlyPrice: numericPrice,
      cbu: cbu.trim(),
      alias: alias.trim(),
      bankName: bankName.trim(),
      accountHolder: accountHolder.trim(),
      adminWhatsapp: adminWa.trim(),
      dueWindowText: dueWindow.trim(),
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 animate-fade-in space-y-8">
      {/* Encabezado Admin */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <p className="text-xs font-bold text-[#2042a3] dark:text-blue-400 mb-1">
            Panel de Administración
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Gestión de COCO-OFICIOS
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 tabular-nums">
            {professionals.length} registrados · {visibleCount} visibles ·{' '}
            {categories.length} categorías · {cities.length} ciudades ·{' '}
            {partnerBusinesses.length} negocios
          </p>
        </div>
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              if (activeTab === 'settings') {
                setActiveTab('pros');
              } else {
                setActiveTab('settings');
              }
            }}
            className={`inline-flex items-center justify-center w-10 h-10 rounded-xl border transition-colors ${
              activeTab === 'settings'
                ? 'bg-[#2042a3] border-[#2042a3] text-white'
                : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#2042a3] hover:text-[#2042a3] dark:hover:text-blue-400'
            }`}
            aria-label="Configuración del panel de administración"
            title="Configuración, gráficos y suscripción"
          >
            <Settings className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={logoutAdmin}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <LogOut className="w-4 h-4" />
            <span>Salir del Admin</span>
          </button>
        </div>
      </div>

      {/* Tabs principales (Suscripción y Cobros migrado al engranaje de configuración) */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800">
        {[
          { id: 'pros', label: `Profesionales (${professionals.length})` },
          { id: 'taxonomy', label: 'Categorías y Ciudades' },
          { id: 'partners', label: `Negocios (${partnerBusinesses.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id as typeof activeTab)}
            className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors whitespace-nowrap tabular-nums ${
              activeTab === t.id
                ? 'border-[#2042a3] dark:border-blue-400 text-[#2042a3] dark:text-blue-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
        {activeTab === 'settings' && (
          <span className="px-4 py-3 text-sm font-bold border-b-2 border-[#2042a3] dark:border-blue-400 text-[#2042a3] dark:text-blue-400 inline-flex items-center gap-1.5 whitespace-nowrap">
            <Settings className="w-4 h-4" />
            <span>Configuración</span>
          </span>
        )}
      </div>

      {!isDatabaseSeeded && (
        <div className="rounded-2xl border border-[#2042a3]/25 dark:border-blue-500/30 bg-[#eef2fc] dark:bg-slate-800/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Database className="w-6 h-6 text-[#2042a3] dark:text-blue-400 shrink-0 mt-0.5" />
            <div className="text-sm text-slate-700 dark:text-slate-200 leading-snug">
              <p className="font-bold text-[#2042a3] dark:text-blue-300">
                Tu base de datos en la nube todavía está vacía
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Hacé clic en el botón para cargar una sola vez tus categorías, ciudades, negocios
                adheridos y perfiles de ejemplo en Cloud Firestore.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={isSeeding}
            onClick={() => void seedInitialDataToCloud()}
            className="px-5 py-2.5 rounded-xl bg-[#2042a3] text-white text-xs font-bold hover:bg-[#17317c] transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            {isSeeding ? 'Cargando en la nube...' : 'Cargar datos iniciales en la nube'}
          </button>
        </div>
      )}

      {/* TAB 1: GESTIÓN DE PROFESIONALES */}
      {activeTab === 'pros' && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <input
              type="text"
              value={proFilter}
              onChange={(e) => setProFilter(e.target.value)}
              placeholder="Buscar por nombre, rubro, email o zona..."
              className="w-full sm:max-w-sm px-4 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 text-sm focus:border-[#2042a3] focus:outline-none"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Solo los profesionales marcados como <strong>Visible</strong> aparecen en el
              buscador público.
            </p>
          </div>

          <div className="space-y-3">
            {filteredPros.map((pro) => {
              const premium = isPremiumVerified(pro);
              return (
              <div
                key={pro.id}
                className={`bg-white dark:bg-slate-900 border rounded-2xl p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-5 ${
                  pro.visible
                    ? 'border-slate-200 dark:border-slate-800'
                    : 'border-amber-200 dark:border-amber-800/70 bg-amber-50/30 dark:bg-amber-950/20'
                }`}
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {pro.firstName} {pro.lastName}
                    </h3>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                      ·
                    </span>
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-400 truncate">
                      {pro.businessName}
                    </span>
                    {premium ? (
                      <VerifiedPremiumBadge />
                    ) : (
                      <StandardProfileBadge />
                    )}
                    {pro.tags
                      .filter((tag) => tag !== 'Verificado')
                      .map((tag) => (
                        <span
                          key={tag}
                          className="text-xs font-bold text-[#2042a3] dark:text-blue-300 bg-[#eef2fc] dark:bg-slate-800 px-2 py-0.5 rounded"
                        >
                          {tag}
                        </span>
                      ))}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {pro.email} · Tel/WA: {pro.whatsapp || pro.phone || 'Sin dato'} ·
                    Registro: <span className="tabular-nums">{formatDateES(pro.registeredAt)}</span>
                  </p>
                  <p className="text-xs text-slate-700 dark:text-slate-300">
                    <strong>Rubros:</strong> {pro.categories.join(', ') || 'Sin asignar'}{' '}
                    <span className="mx-1.5 text-slate-300 dark:text-slate-600">|</span>
                    <strong>Zonas:</strong> {pro.workingZones.join(', ') || 'Sin asignar'}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs">
                    {pro.hasCapDocument || pro.capDocument ? (
                      <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
                        <FileText className="w-3.5 h-3.5" />
                        <span>
                          CAP cargado{pro.capDocument?.fileName ? ` (${pro.capDocument.fileName})` : ''} ·{' '}
                          {pro.verificationStatus === 'Verificado'
                            ? 'Aprobado'
                            : pro.verificationStatus === 'Rechazado'
                              ? 'Rechazado'
                              : 'Pendiente de revisión'}
                        </span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-slate-400 dark:text-slate-500">
                        <FileText className="w-3.5 h-3.5" />
                        <span>Sin CAP cargado</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {/* Selector estado de pago */}
                  <select
                    value={pro.subscriptionStatus}
                    onChange={(e) =>
                      setProfessionalSubscriptionStatus(
                        pro.id,
                        e.target.value as SubscriptionStatus
                      )
                    }
                    className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100"
                    aria-label="Estado de suscripción"
                  >
                    <option value="Mes gratis activo">Mes gratis activo</option>
                    <option value="Al día">Al día</option>
                    <option value="Pendiente">Pendiente</option>
                    <option value="Pausada">Pausada</option>
                  </select>

                  {/* Toggle Visible / Invisible */}
                  <button
                    type="button"
                    onClick={() => toggleProfessionalVisibility(pro.id)}
                    className={`h-10 px-3.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 border transition-colors whitespace-nowrap ${
                      pro.visible
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950'
                        : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {pro.visible ? (
                      <>
                        <Eye className="w-4 h-4" />
                        <span>Visible</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-4 h-4" />
                        <span>Invisible</span>
                      </>
                    )}
                  </button>

                  {/* Verificación CAP / Verificado Premium */}
                  {(pro.hasCapDocument || pro.capDocument) && (
                    <button
                      type="button"
                      disabled={loadingCapId === pro.id}
                      onClick={async () => {
                        if (!pro.capDocument) {
                          setLoadingCapId(pro.id);
                          try {
                            const fetched = await loadCapDocument(pro.id);
                            if (!fetched) {
                              showToast('No se encontró el archivo CAP en la nube.', 'error');
                              return;
                            }
                          } finally {
                            setLoadingCapId(null);
                          }
                        }
                        setCapTargetId(pro.id);
                      }}
                      className="h-10 px-3 rounded-lg border border-[#2042a3]/30 dark:border-blue-500/40 bg-[#eef2fc] dark:bg-slate-800 text-xs font-bold text-[#2042a3] dark:text-blue-300 hover:bg-[#dfe7f9] dark:hover:bg-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{loadingCapId === pro.id ? 'Abriendo...' : 'Ver CAP'}</span>
                    </button>
                  )}
                  {pro.verificationStatus === 'Verificado' && (
                    <button
                      type="button"
                      onClick={() => revokePremiumVerification(pro.id)}
                      className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-amber-400 hover:text-amber-700 dark:hover:text-amber-300 whitespace-nowrap"
                    >
                      Quitar Verificado
                    </button>
                  )}

                  {/* Etiquetas */}
                  <button
                    type="button"
                    onClick={() => setTagTargetId(pro.id)}
                    className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#2042a3] hover:text-[#2042a3] dark:hover:text-blue-400 inline-flex items-center gap-1.5"
                  >
                    <Tag className="w-3.5 h-3.5" />
                    <span>Etiquetas</span>
                  </button>

                  {/* Mensaje interno */}
                  <button
                    type="button"
                    onClick={() => setMessageTargetId(pro.id)}
                    className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#2042a3] hover:text-[#2042a3] dark:hover:text-blue-400 inline-flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Aviso</span>
                  </button>

                  {/* WhatsApp directo */}
                  <a
                    href={buildWhatsappUrl(
                      pro.whatsapp || pro.phone,
                      pro.subscriptionStatus === 'Pendiente' &&
                        getFreeTrialStatus(pro.registeredAt).isExpired
                        ? `Hola ${pro.firstName}! Te escribimos de COCO OFICIOS para avisarte que se cumplió tu mes de prueba gratis y tu perfil pasó a modo invisible. Para volver a figurar visible, envianos tu comprobante de pago por acá y apenas lo recibamos te reactivamos.`
                        : `Hola ${pro.firstName}! Te escribimos desde la administración de COCO-OFICIOS.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-10 px-3 rounded-lg bg-[#2042a3] text-white text-xs font-bold hover:bg-[#17317c] inline-flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>

                  {/* Contador de días del mes gratis (o aviso email si venció) */}
                  {(() => {
                    const trial = getFreeTrialStatus(pro.registeredAt);
                    if (pro.subscriptionStatus === 'Mes gratis activo') {
                      const tone = trial.isExpired
                        ? 'bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-900 text-red-700 dark:text-red-300'
                        : trial.daysRemaining <= 7
                          ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200';
                      return (
                        <span
                          title={
                            trial.expiresAtIso
                              ? `Vence el ${formatDateES(trial.expiresAtIso)}`
                              : 'Contador de 30 días de prueba gratis'
                          }
                          className={`h-10 px-3 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 tabular-nums whitespace-nowrap ${tone}`}
                        >
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {trial.isExpired
                              ? '0 días · Vencido'
                              : `${trial.daysRemaining} ${trial.daysRemaining === 1 ? 'día' : 'días'}`}
                          </span>
                        </span>
                      );
                    }
                    if (pro.subscriptionStatus === 'Pendiente' && trial.isExpired) {
                      return (
                        <>
                          <span
                            title={`Mes gratis finalizado el ${formatDateES(trial.expiresAtIso)}`}
                            className="h-10 px-3 rounded-lg border bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
                          >
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            <span>Mes vencido</span>
                          </span>
                          {pro.email && (
                            <a
                              href={buildTrialExpiredMailtoUrl(pro.email, pro.firstName)}
                              title={`Enviar aviso por email a ${pro.email}`}
                              className="h-10 px-3 rounded-lg border border-red-200 dark:border-red-900 bg-white dark:bg-slate-800 text-xs font-bold text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 inline-flex items-center gap-1.5 whitespace-nowrap"
                            >
                              <Mail className="w-3.5 h-3.5 shrink-0" />
                              <span>Email</span>
                            </a>
                          )}
                        </>
                      );
                    }
                    return null;
                  })()}
                </div>
              </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 2: CATEGORÍAS Y CIUDADES */}
      {activeTab === 'taxonomy' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Categorías */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
            <h2 className="text-lg font-extrabold text-[#2042a3] dark:text-blue-400">
              Categorías de oficios ({categories.length})
            </h2>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newCatName.trim()) return;
                addCategory(
                  newCatName,
                  newCatDesc || 'Servicios profesionales del rubro.',
                  'Wrench',
                  newCatImage
                );
                setNewCatName('');
                setNewCatDesc('');
                setNewCatImage(undefined);
              }}
              className="space-y-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700"
            >
              <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Agregar nueva categoría</p>
              <input
                required
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="Ej: Herrería"
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
              />
              <input
                type="text"
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                placeholder="Breve descripción..."
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
              />
              <div className="pt-1">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                  Imagen de portada (opcional)
                </p>
                <CategoryImagePicker imageUrl={newCatImage} onChange={setNewCatImage} />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2042a3] text-white text-xs font-bold hover:bg-[#17317c] transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Agregar categoría</span>
              </button>
            </form>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {categories.map((cat) => {
                const CatIcon = getCategoryIcon(cat.iconName);
                return (
                  <div key={cat.id} className="py-3.5 flex items-start justify-between gap-3">
                    {editingCatId === cat.id ? (
                      <div className="flex-1 space-y-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                        <div className="space-y-2">
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                            Nombre
                          </label>
                          <input
                            type="text"
                            value={editCatName}
                            onChange={(e) => setEditCatName(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                            Descripción breve
                          </label>
                          <input
                            type="text"
                            value={editCatDesc}
                            onChange={(e) => setEditCatDesc(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:border-[#2042a3] focus:outline-none"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                            Imagen en el inicio
                          </label>
                          <CategoryImagePicker
                            imageUrl={editCatImage}
                            onChange={setEditCatImage}
                            iconName={cat.iconName}
                          />
                        </div>
                        <div className="flex gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              if (!editCatName.trim()) return;
                              updateCategory(cat.id, editCatName, editCatDesc, editCatImage);
                              setEditingCatId(null);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2042a3] text-white text-xs font-bold hover:bg-[#17317c]"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Guardar</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingCatId(null)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-300 dark:hover:bg-slate-600"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Cancelar</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-16 aspect-[4/3] rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden bg-[#eef2fc] dark:bg-slate-800 flex items-center justify-center shrink-0">
                            {cat.imageUrl ? (
                              <img
                                src={cat.imageUrl}
                                alt={cat.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <CatIcon className="w-5 h-5 text-[#2042a3] dark:text-blue-400" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                              {cat.name}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                              {cat.description}
                            </p>
                            <p className="text-[11px] text-slate-400 mt-1">
                              {cat.imageUrl ? 'Con imagen personalizada' : 'Sin imagen (usa ícono)'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCatId(cat.id);
                              setEditCatName(cat.name);
                              setEditCatDesc(cat.description);
                              setEditCatImage(cat.imageUrl);
                            }}
                            className="p-2 text-slate-500 dark:text-slate-400 hover:text-[#2042a3] dark:hover:text-blue-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                            aria-label={`Editar ${cat.name}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteCategory(cat.id)}
                            className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40"
                            aria-label={`Eliminar ${cat.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Ciudades */}
          <section className="space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
              <h2 className="text-lg font-extrabold text-[#2042a3] dark:text-blue-400">
                Ciudades y zonas ({cities.length})
              </h2>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newCityName.trim()) return;
                  addCity(newCityName, newCityProv);
                  setNewCityName('');
                }}
                className="space-y-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700"
              >
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Agregar nueva ciudad</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    required
                    type="text"
                    value={newCityName}
                    onChange={(e) => setNewCityName(e.target.value)}
                    placeholder="Ej: Serrezuela"
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm"
                  />
                  <input
                    type="text"
                    value={newCityProv}
                    onChange={(e) => setNewCityProv(e.target.value)}
                    placeholder="Provincia"
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2042a3] text-white text-xs font-bold hover:bg-[#17317c]"
                >
                  <Plus className="w-4 h-4" />
                  <span>Agregar ciudad</span>
                </button>
              </form>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {cities.map((city) => (
                  <div key={city.id} className="py-3 flex items-center justify-between gap-3">
                    {editingCityId === city.id ? (
                      <div className="flex-1 flex flex-wrap gap-2 items-center">
                        <input
                          type="text"
                          value={editCityName}
                          onChange={(e) => setEditCityName(e.target.value)}
                          className="flex-1 min-w-[120px] px-2.5 py-1.5 rounded bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm"
                        />
                        <input
                          type="text"
                          value={editCityProv}
                          onChange={(e) => setEditCityProv(e.target.value)}
                          className="w-32 px-2.5 py-1.5 rounded bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            updateCity(city.id, editCityName, editCityProv);
                            setEditingCityId(null);
                          }}
                          className="p-1.5 rounded bg-[#2042a3] text-white"
                          aria-label="Guardar"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCityId(null)}
                          className="p-1.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200"
                          aria-label="Cancelar"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">{city.name}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{city.province}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCityId(city.id);
                              setEditCityName(city.name);
                              setEditCityProv(city.province);
                            }}
                            className="p-2 text-slate-500 dark:text-slate-400 hover:text-[#2042a3] dark:hover:text-blue-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                            aria-label={`Editar ${city.name}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteCity(city.id)}
                            className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40"
                            aria-label={`Eliminar ${city.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {zoneSuggestions.length > 0 && (
              <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Zonas sugeridas por usuarios ({zoneSuggestions.length})
                </h3>
                <div className="space-y-2 text-xs">
                  {zoneSuggestions.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between gap-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5"
                    >
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">
                          {s.zoneName} ({s.province})
                        </p>
                        <p className="text-slate-500 dark:text-slate-400">
                          Sugerido por {s.suggestedBy} · {formatDateES(s.date)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => addCity(s.zoneName, s.province)}
                        className="text-[#2042a3] dark:text-blue-400 font-bold hover:underline shrink-0"
                      >
                        + Sumar
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 3: NEGOCIOS ADHERIDOS (carteles visibles en el inicio) */}
      {activeTab === 'partners' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in">
          <datalist id="admin-partner-cities">
            {cities.map((c) => (
              <option key={c.id} value={c.name} />
            ))}
          </datalist>

          {/* Alta de negocio */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newBizName.trim()) return;
              addPartnerBusiness({
                name: newBizName,
                rubro: newBizRubro,
                address: newBizAddress,
                city: newBizCity,
                phone: newBizPhone,
              });
              setNewBizName('');
              setNewBizRubro('');
              setNewBizAddress('');
              setNewBizCity('');
              setNewBizPhone('');
            }}
            className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4"
          >
            <div>
              <h2 className="text-lg font-extrabold text-[#2042a3] dark:text-blue-400">
                Agregar negocio adherido
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Aparecerá automáticamente en la sección «Negocios que ya se sumaron» del inicio.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Nombre del comercio *
              </label>
              <input
                required
                type="text"
                value={newBizName}
                onChange={(e) => setNewBizName(e.target.value)}
                placeholder="Ej: Ferretería El Tornillo"
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Rubro *
              </label>
              <input
                required
                type="text"
                value={newBizRubro}
                onChange={(e) => setNewBizRubro(e.target.value)}
                placeholder="Ej: Ferretería y Bulonería"
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Dirección *
                </label>
                <input
                  required
                  type="text"
                  value={newBizAddress}
                  onChange={(e) => setNewBizAddress(e.target.value)}
                  placeholder="Ej: Av. Sarmiento 610"
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Ciudad *
                </label>
                <input
                  required
                  list="admin-partner-cities"
                  type="text"
                  value={newBizCity}
                  onChange={(e) => setNewBizCity(e.target.value)}
                  placeholder="Ej: Cruz del Eje"
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Teléfono *
              </label>
              <input
                required
                type="text"
                value={newBizPhone}
                onChange={(e) => setNewBizPhone(e.target.value)}
                placeholder="Ej: 3549-423110"
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm tabular-nums focus:border-[#2042a3] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#2042a3] text-white text-xs font-bold hover:bg-[#17317c] transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Agregar negocio</span>
            </button>
          </form>

          {/* Listado y edición de negocios */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-[#2042a3] dark:text-blue-400">
              Negocios con cartel en el inicio ({partnerBusinesses.length})
            </h2>

            {partnerBusinesses.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                Todavía no hay negocios cargados. Usá el formulario de la izquierda para sumar el primero.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {partnerBusinesses.map((biz) => (
                  <div key={biz.id} className="py-4 first:pt-1 last:pb-1">
                    {editingBizId === biz.id ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!editBizName.trim()) return;
                          updatePartnerBusiness(biz.id, {
                            name: editBizName,
                            rubro: editBizRubro,
                            address: editBizAddress,
                            city: editBizCity,
                            phone: editBizPhone,
                          });
                          setEditingBizId(null);
                        }}
                        className="space-y-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                              Nombre del comercio *
                            </label>
                            <input
                              required
                              type="text"
                              value={editBizName}
                              onChange={(e) => setEditBizName(e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                              Rubro *
                            </label>
                            <input
                              required
                              type="text"
                              value={editBizRubro}
                              onChange={(e) => setEditBizRubro(e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                              Dirección *
                            </label>
                            <input
                              required
                              type="text"
                              value={editBizAddress}
                              onChange={(e) => setEditBizAddress(e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:border-[#2042a3] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                              Ciudad *
                            </label>
                            <input
                              required
                              list="admin-partner-cities"
                              type="text"
                              value={editBizCity}
                              onChange={(e) => setEditBizCity(e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:border-[#2042a3] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                              Teléfono *
                            </label>
                            <input
                              required
                              type="text"
                              value={editBizPhone}
                              onChange={(e) => setEditBizPhone(e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs tabular-nums focus:border-[#2042a3] focus:outline-none"
                            />
                          </div>
                        </div>
                        <div className="flex gap-2 pt-1">
                          <button
                            type="submit"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2042a3] text-white text-xs font-bold hover:bg-[#17317c]"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Guardar</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingBizId(null)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-300 dark:hover:bg-slate-600"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Cancelar</span>
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div className="w-10 h-10 rounded-lg bg-[#eef2fc] dark:bg-slate-800 text-[#2042a3] dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                            <Store className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                              {biz.name}
                            </p>
                            <p className="text-xs font-medium text-[#2042a3] dark:text-blue-400 mt-0.5">
                              {biz.rubro}
                            </p>
                            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                              {biz.address}, {biz.city}
                            </p>
                            <p className="text-xs font-medium text-slate-700 dark:text-slate-300 tabular-nums mt-0.5">
                              Tel: {biz.phone}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingBizId(biz.id);
                              setEditBizName(biz.name);
                              setEditBizRubro(biz.rubro);
                              setEditBizAddress(biz.address);
                              setEditBizCity(biz.city);
                              setEditBizPhone(biz.phone);
                            }}
                            className="p-2 text-slate-500 dark:text-slate-400 hover:text-[#2042a3] dark:hover:text-blue-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                            aria-label={`Editar ${biz.name}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deletePartnerBusiness(biz.id)}
                            className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40"
                            aria-label={`Eliminar ${biz.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* VISTA DEL ENGRANAJE: CONFIGURACIÓN, GRÁFICOS, SUSCRIPCIÓN Y ACCESO ADMIN */}
      {activeTab === 'settings' && (
        <section className="space-y-6 animate-fade-in">
          <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit">
            {[
              { id: 'charts', label: 'Gráficos de gestión', icon: BarChart3 },
              { id: 'subscription', label: 'Suscripción y Cobros', icon: CreditCard },
              { id: 'security', label: 'Usuario y Contraseña', icon: ShieldCheck },
            ].map((sub) => {
              const Icon = sub.icon;
              const isSelected = settingsTab === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSettingsTab(sub.id as typeof settingsTab)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'bg-white dark:bg-slate-800 text-[#2042a3] dark:text-blue-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{sub.label}</span>
                </button>
              );
            })}
          </div>

          {settingsTab === 'charts' && <AdminAnalyticsCharts />}

          {settingsTab === 'subscription' && (
            <div className="max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="text-xl font-extrabold text-[#2042a3] dark:text-blue-400">
                  Configuración de Suscripción y Cobros
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Estos datos se muestran automáticamente dentro del Dashboard de cada
                  profesional registrado.
                </p>
              </div>

              <form onSubmit={handleSaveSubscription} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Precio mensual (ARS)
                    </label>
                    <input
                      required
                      type="number"
                      min={0}
                      step={500}
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm tabular-nums focus:border-[#2042a3] focus:outline-none"
                    />
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                      Vista previa: {formatARS(Number(price) || 0)} ARS
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Ventana de vencimiento
                    </label>
                    <input
                      required
                      type="text"
                      value={dueWindow}
                      onChange={(e) => setDueWindow(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      CBU / CVU
                    </label>
                    <input
                      required
                      type="text"
                      value={cbu}
                      onChange={(e) => setCbu(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm tabular-nums focus:border-[#2042a3] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Alias
                    </label>
                    <input
                      required
                      type="text"
                      value={alias}
                      onChange={(e) => setAlias(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Banco / Billetera
                  </label>
                  <input
                    type="text"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Titular de la cuenta
                  </label>
                  <input
                    type="text"
                    value={accountHolder}
                    onChange={(e) => setAccountHolder(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    WhatsApp principal del proyecto / comprobantes
                  </label>
                  <input
                    type="text"
                    value={adminWa}
                    onChange={(e) => setAdminWa(e.target.value)}
                    placeholder="https://wa.link/u357il"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                  />
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    Podés usar un enlace directo (ej: https://wa.link/u357il) o un número con código de país.
                  </p>
                </div>

                <div className="pt-3">
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-[#2042a3] text-white font-bold text-sm hover:bg-[#17317c] transition-colors"
                  >
                    Guardar configuración
                  </button>
                </div>
              </form>
            </div>
          )}

          {settingsTab === 'security' && (
            <div className="max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="text-xl font-extrabold text-[#2042a3] dark:text-blue-400">
                  Seguridad y Base de Datos en la Nube
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Tu panel ahora está protegido por autenticación real de Google y conectado a
                  Cloud Firestore. Todos los cambios se guardan al instante para todos los usuarios.
                </p>
              </div>

              <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 space-y-1.5 text-sm">
                <p className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Administrador conectado</span>
                </p>
                <p className="text-emerald-900/80 dark:text-emerald-200/80 text-xs">
                  Cuenta: <strong>{authUser?.email || PRIMARY_ADMIN_EMAIL}</strong>
                </p>
                <p className="text-[11px] text-emerald-800/70 dark:text-emerald-300/70">
                  Solo esta cuenta verificada de Google puede modificar categorías, negocios,
                  ciudades, suscripciones o aprobar certificados CAP.
                </p>
              </div>

              {!isDatabaseSeeded && (
                <div className="rounded-xl border border-[#2042a3]/25 dark:border-blue-500/30 bg-[#eef2fc] dark:bg-slate-800/70 p-4 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <Database className="w-5 h-5 text-[#2042a3] dark:text-blue-400 shrink-0 mt-0.5" />
                    <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      <p className="font-bold text-slate-900 dark:text-white mb-0.5">
                        Base de datos recién conectada
                      </p>
                      Podés cargar de una sola vez las categorías, ciudades, negocios adheridos y
                      perfiles iniciales de ejemplo en la nube para empezar a editarlos.
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={isSeeding}
                    onClick={() => void seedInitialDataToCloud()}
                    className="px-4 py-2.5 rounded-xl bg-[#2042a3] text-white text-xs font-bold hover:bg-[#17317c] transition-colors disabled:opacity-60"
                  >
                    {isSeeding ? 'Cargando datos en la nube...' : 'Cargar datos iniciales en la nube'}
                  </button>
                </div>
              )}

              <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed pt-2 border-t border-slate-100 dark:border-slate-800">
                <p className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  ¿Usás un dominio propio (como cocooficios.com)?
                </p>
                <p>
                  Recordá agregar <strong className="text-slate-800 dark:text-slate-200">cocooficios.com</strong> en{' '}
                  <em>Firebase Console → Authentication → Settings → Authorized domains</em> para
                  que el inicio de sesión con Google funcione también en tu dominio propio.
                </p>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Modal: Enviar aviso interno */}
      {messageTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
          onClick={() => setMessageTargetId(null)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#2042a3] dark:text-blue-400">
                Enviar aviso a {messageTarget.firstName} {messageTarget.lastName}
              </h3>
              <button
                type="button"
                onClick={() => setMessageTargetId(null)}
                className="p-1.5 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Este mensaje aparecerá destacado en el Dashboard cuando el profesional inicie
              sesión.
            </p>
            <form onSubmit={handleSendMessage} className="space-y-4">
              <textarea
                required
                rows={4}
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Ej: Recordá enviar el comprobante de tu cuota mensual antes del día 10."
                className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setMessageTargetId(null)}
                  className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#2042a3] text-white text-xs font-bold hover:bg-[#17317c]"
                >
                  Enviar aviso
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Etiquetas promocionales */}
      {tagTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
          onClick={() => setTagTargetId(null)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#2042a3] dark:text-blue-400">
                Etiquetas para {tagTarget.firstName} {tagTarget.lastName}
              </h3>
              <button
                type="button"
                onClick={() => setTagTargetId(null)}
                className="p-1.5 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              La insignia <strong>Verificado Premium</strong> se aprueba desde el botón{' '}
              <strong>Ver CAP</strong> una vez comprobado el certificado.
            </p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_TAGS.filter((tag) => tag !== 'Verificado').map((tag) => {
                const active = tagTarget.tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleProfessionalTag(tagTarget.id, tag)}
                    className={`px-3 py-2 rounded-lg text-xs font-bold border transition-colors ${
                      active
                        ? 'bg-[#2042a3] border-[#2042a3] text-white'
                        : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#2042a3]'
                    }`}
                  >
                    {active ? `✓ ${tag}` : `+ ${tag}`}
                  </button>
                );
              })}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!customTag.trim()) return;
                toggleProfessionalTag(tagTarget.id, customTag);
                setCustomTag('');
              }}
              className="flex gap-2 pt-2"
            >
              <input
                type="text"
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                placeholder="Otra etiqueta personalizada..."
                className="flex-1 px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#eef2fc] dark:bg-slate-800 text-[#2042a3] dark:text-blue-400 text-xs font-bold hover:bg-[#dfe7f9] dark:hover:bg-slate-700"
              >
                Sumar
              </button>
            </form>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setTagTargetId(null)}
                className="px-4 py-2 rounded-lg bg-[#2042a3] text-white text-xs font-bold"
              >
                Listo
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal: Vista previa y aprobación de CAP */}
      {capTarget && capTarget.capDocument && (
        <CapPreviewModal
          document={capTarget.capDocument}
          professionalName={`${capTarget.firstName} ${capTarget.lastName}`}
          onClose={() => setCapTargetId(null)}
          adminControls={{
            isAccountUpToDate: capTarget.subscriptionStatus === 'Al día',
            isAlreadyVerified: isPremiumVerified(capTarget),
            onApprove: () => {
              approvePremiumVerification(capTarget.id);
              setCapTargetId(null);
            },
            onReject: () => {
              rejectPremiumVerification(capTarget.id);
              setCapTargetId(null);
            },
          }}
        />
      )}
    </div>
  );
}
