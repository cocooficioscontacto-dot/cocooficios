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
  Settings,
  BarChart3,
  ShieldCheck,
  Store,
  FileText,
  Database,
  ChevronDown,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PRIMARY_ADMIN_EMAIL } from '../lib/firebase';
import { SUGGESTED_TAGS } from '../data/seedData';
import {
  buildWhatsappUrl,
  formatDateES,
  formatExternalUrl,
  getCategoryIcon,
  getCategoryIconLabel,
  isPremiumVerified,
  isValidCategoryIconName,
  suggestCategoryIconName,
} from '../utils/format';
import { AdminAnalyticsCharts } from './AdminAnalyticsCharts';
import {
  VerifiedPremiumBadge,
  StandardProfileBadge,
} from './VerificationBadge';
import { CapPreviewModal } from './CapPreviewModal';
import { CategoryIconPicker } from './CategoryIconPicker';
import {
  ZonesMultiSelect,
  CategoriesCheckboxSelector,
} from './ProfileFormFields';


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
    deletedProfiles,
    subscriptionConfig,
    toggleProfessionalVisibility,
    toggleProfessionalTag,
    renameProfessionalTag,
    updateProfessional,
    deleteProfessionalAccount,
    removeDeletedProfileRecord,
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
  const [activeTab, setActiveTab] = useState<'pros' | 'taxonomy' | 'partners' | 'deleted' | 'settings'>('pros');
  const [settingsTab, setSettingsTab] = useState<'charts' | 'contact' | 'security'>('charts');
  const [proFilter, setProFilter] = useState('');
  const [loadingCapId, setLoadingCapId] = useState<string | null>(null);

  // Modal mensaje interno
  const [messageTargetId, setMessageTargetId] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');

  // Modal etiquetas
  const [tagTargetId, setTagTargetId] = useState<string | null>(null);
  const [customTag, setCustomTag] = useState('');
  const [editingTagName, setEditingTagName] = useState<string | null>(null);
  const [editingTagValue, setEditingTagValue] = useState('');
  const [savedCustomTags, setSavedCustomTags] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('coco_admin_custom_tags_v1');
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((t): t is string => typeof t === 'string') : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('coco_admin_custom_tags_v1', JSON.stringify(savedCustomTags));
    } catch {
      // ignore storage errors
    }
  }, [savedCustomTags]);

  // Modal vista previa CAP
  const [capTargetId, setCapTargetId] = useState<string | null>(null);

  // Menú desplegable de acciones por profesional (Editar / Eliminar)
  const [openActionsProId, setOpenActionsProId] = useState<string | null>(null);

  // Modal editar profesional desde Admin
  const [editProId, setEditProId] = useState<string | null>(null);
  const [editProFirstName, setEditProFirstName] = useState('');
  const [editProLastName, setEditProLastName] = useState('');
  const [editProBusinessName, setEditProBusinessName] = useState('');
  const [editProOwnerLabel, setEditProOwnerLabel] = useState('');
  const [editProWhatsapp, setEditProWhatsapp] = useState('');
  const [editProWhatsapp2, setEditProWhatsapp2] = useState('');
  const [editProLandline, setEditProLandline] = useState('');
  const [editProWebsite, setEditProWebsite] = useState('');
  const [editProAddress, setEditProAddress] = useState('');
  const [editProBio, setEditProBio] = useState('');
  const [editProZones, setEditProZones] = useState<string[]>([]);
  const [editProCategories, setEditProCategories] = useState<string[]>([]);
  const [savingEditPro, setSavingEditPro] = useState(false);

  // Modal confirmar eliminación de profesional desde Admin
  const [deleteProId, setDeleteProId] = useState<string | null>(null);
  const [deletingPro, setDeletingPro] = useState(false);

  useEffect(() => {
    if (!openActionsProId) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest('[data-pro-actions-menu]')) {
        setOpenActionsProId(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenActionsProId(null);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [openActionsProId]);

  // Form categorías
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('Wrench');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editCatName, setEditCatName] = useState('');
  const [editCatDesc, setEditCatDesc] = useState('');
  const [editCatIcon, setEditCatIcon] = useState('Wrench');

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

  // Contacto del proyecto
  const [adminWa, setAdminWa] = useState(subscriptionConfig.adminWhatsapp);

  useEffect(() => {
    setAdminWa(subscriptionConfig.adminWhatsapp);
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
  const editProTarget = professionals.find((p) => p.id === editProId) || null;
  const deleteProTarget = professionals.find((p) => p.id === deleteProId) || null;

  const openEditProModal = (pro: typeof professionals[number]) => {
    setOpenActionsProId(null);
    setEditProId(pro.id);
    setEditProFirstName(pro.firstName || '');
    setEditProLastName(pro.lastName || '');
    setEditProBusinessName(pro.businessName || '');
    setEditProOwnerLabel(pro.ownerLabel || '');
    setEditProWhatsapp(pro.whatsapp || '');
    setEditProWhatsapp2(pro.whatsapp2 || '');
    setEditProLandline(pro.landlinePhone || '');
    setEditProWebsite(pro.website || '');
    setEditProAddress(pro.address || '');
    setEditProBio(pro.bio || '');
    setEditProZones(pro.workingZones || []);
    setEditProCategories(pro.categories || []);
  };

  const handleSaveEditPro = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProTarget) return;
    const trimmedWebsite = editProWebsite.trim();
    if (trimmedWebsite && !formatExternalUrl(trimmedWebsite)) {
      showToast(
        'Ingresá un enlace válido para la web o portfolio (ej: https://linktr.ee/usuario).',
        'error'
      );
      return;
    }
    setSavingEditPro(true);
    try {
      await updateProfessional(editProTarget.id, {
        firstName: editProFirstName.trim().slice(0, 60),
        lastName: editProLastName.trim().slice(0, 60),
        businessName:
          editProBusinessName.trim().slice(0, 120) ||
          `${editProFirstName.trim()} ${editProLastName.trim()}`.trim(),
        ownerLabel: editProOwnerLabel.trim().slice(0, 100),
        whatsapp: editProWhatsapp.trim().slice(0, 40),
        whatsapp2: editProWhatsapp2.trim().slice(0, 40),
        landlinePhone: editProLandline.trim().slice(0, 40),
        website: trimmedWebsite.slice(0, 300),
        address: editProAddress.trim().slice(0, 200),
        bio: editProBio.slice(0, 1200),
        workingZones: editProZones,
        baseCity: editProZones[0] || editProTarget.baseCity,
        categories: editProCategories,
      });
      setEditProId(null);
      showToast('Perfil actualizado desde administración.');
    } finally {
      setSavingEditPro(false);
    }
  };

  const handleConfirmDeletePro = async () => {
    if (!deleteProTarget) return;
    setDeletingPro(true);
    try {
      await deleteProfessionalAccount(deleteProTarget.id, { byAdmin: true });
      setDeleteProId(null);
    } finally {
      setDeletingPro(false);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageTarget || !messageText.trim()) return;
    sendAdminMessage(messageTarget.id, messageText);
    setMessageText('');
    setMessageTargetId(null);
  };

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    updateSubscriptionConfig({
      adminWhatsapp: adminWa.trim(),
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
            title="Configuración, gráficos y contacto"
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

      {/* Tabs principales */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800">
        {[
          { id: 'pros', label: `Profesionales (${professionals.length})` },
          { id: 'taxonomy', label: 'Categorías y Ciudades' },
          { id: 'partners', label: `Negocios (${partnerBusinesses.length})` },
          { id: 'deleted', label: `Eliminados (${deletedProfiles.length})` },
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
                      .filter((tag) => tag !== 'Verificado' && tag !== 'Promo Mes Gratis')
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

                  {/* Desplegable Editar / Eliminar */}
                  <div className="relative" data-pro-actions-menu>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenActionsProId((prev) => (prev === pro.id ? null : pro.id))
                      }
                      aria-haspopup="menu"
                      aria-expanded={openActionsProId === pro.id}
                      className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#2042a3] hover:text-[#2042a3] dark:hover:text-blue-400 inline-flex items-center gap-1 whitespace-nowrap transition-colors"
                    >
                      <span>Opciones</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform ${
                          openActionsProId === pro.id ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {openActionsProId === pro.id && (
                      <div
                        role="menu"
                        className="absolute right-0 mt-1.5 w-44 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl z-30 py-1.5 overflow-hidden animate-fade-in"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => openEditProModal(pro)}
                          className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-[#eef2fc] dark:hover:bg-slate-700 hover:text-[#2042a3] dark:hover:text-blue-300 flex items-center gap-2.5 transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5 shrink-0" />
                          <span>Editar perfil</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setOpenActionsProId(null);
                            setDeleteProId(pro.id);
                          }}
                          className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 flex items-center gap-2.5 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5 shrink-0" />
                          <span>Eliminar cuenta</span>
                        </button>
                      </div>
                    )}
                  </div>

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
                      `Hola ${pro.firstName}! Te escribimos desde la administración de COCO-OFICIOS.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-10 px-3 rounded-lg bg-[#2042a3] text-white text-xs font-bold hover:bg-[#17317c] inline-flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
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
                  newCatIcon
                );
                setNewCatName('');
                setNewCatDesc('');
                setNewCatIcon('Wrench');
              }}
              className="space-y-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700"
            >
              <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Agregar nueva categoría</p>
              <div className="flex items-center gap-3">
                <CategoryIconPicker
                  value={newCatIcon}
                  onChange={setNewCatIcon}
                />
                <input
                  required
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="Ej: Herrería"
                  className="flex-1 px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                />
              </div>
              <input
                type="text"
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                placeholder="Breve descripción..."
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Hacé clic en el ícono de la izquierda para elegir uno del banco de oficios y servicios. Actual: <span className="font-semibold text-slate-700 dark:text-slate-200">{getCategoryIconLabel(newCatIcon)}</span>.
              </p>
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
                const CatIcon = getCategoryIcon(cat.iconName, cat.name);
                return (
                  <div key={cat.id} className="py-3.5 flex items-start justify-between gap-3">
                    {editingCatId === cat.id ? (
                      <div className="flex-1 space-y-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                        <div className="space-y-2">
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                            Ícono y nombre
                          </label>
                          <div className="flex items-center gap-2.5">
                            <CategoryIconPicker
                              value={editCatIcon}
                              onChange={setEditCatIcon}
                              size="sm"
                              compact
                            />
                            <input
                              type="text"
                              value={editCatName}
                              onChange={(e) => setEditCatName(e.target.value)}
                              className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                            />
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Ícono seleccionado: <span className="font-semibold text-slate-700 dark:text-slate-200">{getCategoryIconLabel(editCatIcon)}</span>
                          </p>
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
                        <div className="flex gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              if (!editCatName.trim()) return;
                              updateCategory(cat.id, editCatName, editCatDesc, editCatIcon);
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
                          <div className="w-11 h-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#eef2fc] dark:bg-slate-800 flex items-center justify-center shrink-0">
                            <CatIcon className="w-5 h-5 text-[#2042a3] dark:text-blue-400" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                              {cat.name}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 break-words">
                              {cat.description}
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
                              setEditCatIcon(
                                isValidCategoryIconName(cat.iconName)
                                  ? cat.iconName!
                                  : suggestCategoryIconName(cat.name)
                              );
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

      {/* TAB 4: PERFILES ELIMINADOS (separados por quién los eliminó) */}
      {activeTab === 'deleted' && (() => {
        const deletedByAdmin = deletedProfiles.filter((d) => d.deletedBy === 'admin');
        const deletedByPro = deletedProfiles.filter((d) => d.deletedBy === 'professional');

        const formatDeletedAt = (raw: string) => {
          if (!raw) return 'Sin fecha';
          if (raw.includes('T')) {
            const parsed = new Date(raw);
            if (!Number.isNaN(parsed.getTime())) {
              return parsed.toLocaleString('es-AR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              });
            }
          }
          return formatDateES(raw);
        };

        const renderDeletedList = (
          items: typeof deletedProfiles,
          emptyText: string,
          accentClass: string
        ) => {
          if (items.length === 0) {
            return (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-sm text-slate-500 dark:text-slate-400">
                {emptyText}
              </div>
            );
          }
          return (
            <div className="space-y-3">
              {items.map((rec) => (
                <div
                  key={rec.id}
                  className={`rounded-xl border p-4 bg-white dark:bg-slate-900 flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${accentClass}`}
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {`${rec.firstName} ${rec.lastName}`.trim() || 'Sin nombre'}
                      </h3>
                      {rec.businessName && (
                        <>
                          <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                            ·
                          </span>
                          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                            {rec.businessName}
                          </span>
                        </>
                      )}
                      {rec.ownerLabel && (
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          (de {rec.ownerLabel})
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {rec.email || 'Sin correo'} · Tel/WA: {rec.whatsapp || rec.phone || 'Sin dato'}
                    </p>
                    <p className="text-xs text-slate-700 dark:text-slate-300">
                      <strong>Rubros:</strong> {rec.categories.join(', ') || 'Sin asignar'}{' '}
                      <span className="mx-1.5 text-slate-300 dark:text-slate-600">|</span>
                      <strong>Zonas:</strong> {rec.workingZones.join(', ') || 'Sin asignar'}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums pt-0.5">
                      Registro: {rec.registeredAt ? formatDateES(rec.registeredAt) : 'Sin dato'} ·
                      Eliminado: {formatDeletedAt(rec.deletedAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void removeDeletedProfileRecord(rec.id)}
                    title="Quitar de este historial"
                    aria-label="Quitar registro de eliminados"
                    className="h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-red-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 inline-flex items-center gap-1.5 shrink-0 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Quitar</span>
                  </button>
                </div>
              ))}
            </div>
          );
        };

        return (
          <section className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              {/* Listado 1: Eliminados por administración */}
              <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
                <div>
                  <h2 className="text-lg font-extrabold text-[#2042a3] dark:text-blue-400">
                    Eliminados por administración ({deletedByAdmin.length})
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Cuentas quitadas desde este panel (erróneas, duplicadas o a pedido del titular).
                  </p>
                </div>
                {renderDeletedList(
                  deletedByAdmin,
                  'No hay perfiles eliminados por administración.',
                  'border-slate-200 dark:border-slate-800'
                )}
              </div>

              {/* Listado 2: Eliminados por los mismos profesionales */}
              <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
                <div>
                  <h2 className="text-lg font-extrabold text-amber-700 dark:text-amber-400">
                    Eliminados por los profesionales ({deletedByPro.length})
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Cuentas dadas de baja directamente por cada profesional desde su panel.
                  </p>
                </div>
                {renderDeletedList(
                  deletedByPro,
                  'Ningún profesional eliminó su cuenta todavía.',
                  'border-amber-200/80 dark:border-amber-900/60'
                )}
              </div>
            </div>
          </section>
        );
      })()}

      {/* VISTA DEL ENGRANAJE: CONFIGURACIÓN, GRÁFICOS, CONTACTO Y ACCESO ADMIN */}
      {activeTab === 'settings' && (
        <section className="space-y-6 animate-fade-in">
          <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit">
            {[
              { id: 'charts', label: 'Gráficos de gestión', icon: BarChart3 },
              { id: 'contact', label: 'Contacto', icon: MessageCircle },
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

          {settingsTab === 'contact' && (
            <div className="max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="text-xl font-extrabold text-[#2042a3] dark:text-blue-400">
                  Contacto oficial del proyecto
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Enlace de WhatsApp principal utilizado en el sitio para consultas generales y
                  soporte.
                </p>
              </div>

              <form onSubmit={handleSaveContact} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    WhatsApp principal del proyecto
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
                    Guardar contacto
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
                  ciudades o aprobar certificados CAP.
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
                placeholder="Ej: ¡Bienvenido a COCO-OFICIOS! Recordá sumar fotos de tus trabajos para destacar tu perfil."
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
      {tagTarget && (() => {
        const defaultTags = SUGGESTED_TAGS.filter((tag) => tag !== 'Verificado');
        const allAvailableTags: string[] = [];
        const addUnique = (raw: string) => {
          const clean = raw.trim();
          if (!clean) return;
          if (clean.toLowerCase() === 'verificado' || clean === 'Promo Mes Gratis') return;
          if (!allAvailableTags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
            allAvailableTags.push(clean);
          }
        };
        defaultTags.forEach(addUnique);
        savedCustomTags.forEach(addUnique);
        tagTarget.tags.forEach(addUnique);
        professionals.forEach((p) => p.tags.forEach(addUnique));

        const closeTagModal = () => {
          setTagTargetId(null);
          setEditingTagName(null);
          setEditingTagValue('');
          setCustomTag('');
        };

        const handleAddCustomTag = (e: React.FormEvent) => {
          e.preventDefault();
          const clean = customTag.trim();
          if (!clean || clean.toLowerCase() === 'verificado') return;
          const existingMatch = allAvailableTags.find(
            (t) => t.toLowerCase() === clean.toLowerCase()
          );
          const tagToUse = existingMatch || clean;
          const isDefault = defaultTags.some((t) => t.toLowerCase() === tagToUse.toLowerCase());
          if (!isDefault) {
            setSavedCustomTags((prev) =>
              prev.some((t) => t.toLowerCase() === tagToUse.toLowerCase())
                ? prev
                : [...prev, tagToUse]
            );
          }
          if (!tagTarget.tags.includes(tagToUse)) {
            void toggleProfessionalTag(tagTarget.id, tagToUse);
          }
          setCustomTag('');
        };

        const handleSaveTagRename = (oldName: string) => {
          const cleanNew = editingTagValue.trim();
          if (!cleanNew || cleanNew.toLowerCase() === 'verificado') {
            setEditingTagName(null);
            return;
          }
          if (cleanNew === oldName) {
            setEditingTagName(null);
            return;
          }
          const isDefaultNew = defaultTags.some((t) => t.toLowerCase() === cleanNew.toLowerCase());
          setSavedCustomTags((prev) => {
            const withoutOld = prev.filter((t) => t.toLowerCase() !== oldName.toLowerCase());
            if (isDefaultNew) return withoutOld;
            if (withoutOld.some((t) => t.toLowerCase() === cleanNew.toLowerCase())) {
              return withoutOld;
            }
            return [...withoutOld, cleanNew];
          });
          if (tagTarget.tags.includes(oldName)) {
            void renameProfessionalTag(tagTarget.id, oldName, cleanNew);
          }
          setEditingTagName(null);
          setEditingTagValue('');
        };

        const handleRemoveTag = (tag: string, isDefault: boolean) => {
          if (tagTarget.tags.includes(tag)) {
            void toggleProfessionalTag(tagTarget.id, tag);
          }
          if (!isDefault) {
            setSavedCustomTags((prev) =>
              prev.filter((t) => t.toLowerCase() !== tag.toLowerCase())
            );
          }
          if (editingTagName === tag) {
            setEditingTagName(null);
            setEditingTagValue('');
          }
        };

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
            onClick={closeTagModal}
          >
            <div
              className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 animate-fade-in"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-extrabold text-[#2042a3] dark:text-blue-400">
                  Etiquetas para {tagTarget.firstName} {tagTarget.lastName}
                </h3>
                <button
                  type="button"
                  onClick={closeTagModal}
                  className="p-1.5 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                  aria-label="Cerrar etiquetas"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Hacé clic en una etiqueta para mostrarla u ocultarla en el perfil. Usá el lápiz
                para editarla o la <strong>×</strong> para quitarla. La insignia{' '}
                <strong>Verificado Premium</strong> se aprueba desde <strong>Ver CAP</strong>.
              </p>

              <div className="flex flex-wrap gap-2">
                {allAvailableTags.map((tag) => {
                  const active = tagTarget.tags.includes(tag);
                  const isDefault = defaultTags.some((t) => t.toLowerCase() === tag.toLowerCase());

                  if (editingTagName === tag) {
                    return (
                      <form
                        key={tag}
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleSaveTagRename(tag);
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[#2042a3] bg-[#eef2fc] dark:bg-slate-800"
                      >
                        <input
                          type="text"
                          autoFocus
                          value={editingTagValue}
                          onChange={(e) => setEditingTagValue(e.target.value)}
                          className="w-32 px-2 py-1 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-[#2042a3]"
                        />
                        <button
                          type="submit"
                          className="p-1 rounded bg-[#2042a3] text-white hover:bg-[#17317c]"
                          title="Guardar nombre"
                          aria-label="Guardar nombre"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTagName(null);
                            setEditingTagValue('');
                          }}
                          className="p-1 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200"
                          title="Cancelar edición"
                          aria-label="Cancelar edición"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    );
                  }

                  return (
                    <div
                      key={tag}
                      className={`inline-flex items-center rounded-lg border text-xs font-bold transition-colors overflow-hidden ${
                        active
                          ? 'bg-[#2042a3] border-[#2042a3] text-white'
                          : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (!isDefault) {
                            setSavedCustomTags((prev) =>
                              prev.some((t) => t.toLowerCase() === tag.toLowerCase())
                                ? prev
                                : [...prev, tag]
                            );
                          }
                          void toggleProfessionalTag(tagTarget.id, tag);
                        }}
                        title={
                          active
                            ? `Visible en el perfil — clic para ocultar "${tag}"`
                            : `Oculta — clic para mostrar "${tag}"`
                        }
                        className={`px-3 py-2 inline-flex items-center gap-1.5 transition-colors ${
                          active
                            ? 'hover:bg-[#17317c]'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-700/70'
                        }`}
                      >
                        <span>{active ? `✓ ${tag}` : `+ ${tag}`}</span>
                      </button>

                      {!isDefault && (
                        <div
                          className={`inline-flex items-center border-l ${
                            active
                              ? 'border-white/20'
                              : 'border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTagName(tag);
                              setEditingTagValue(tag);
                            }}
                            title={`Editar "${tag}"`}
                            aria-label={`Editar etiqueta ${tag}`}
                            className={`p-2 transition-colors ${
                              active
                                ? 'text-white/85 hover:text-white hover:bg-[#17317c]'
                                : 'text-slate-500 dark:text-slate-400 hover:text-[#2042a3] dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                            }`}
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveTag(tag, false)}
                            title={`Quitar "${tag}"`}
                            aria-label={`Quitar etiqueta ${tag}`}
                            className={`p-2 transition-colors ${
                              active
                                ? 'text-white/85 hover:text-white hover:bg-red-600'
                                : 'text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40'
                            }`}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <form onSubmit={handleAddCustomTag} className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={customTag}
                  onChange={(e) => setCustomTag(e.target.value)}
                  placeholder="Otra etiqueta personalizada..."
                  className="flex-1 px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:border-[#2042a3] focus:outline-none"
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
                  onClick={closeTagModal}
                  className="px-4 py-2 rounded-lg bg-[#2042a3] text-white text-xs font-bold hover:bg-[#17317c]"
                >
                  Listo
                </button>
              </div>
            </div>
          </div>
        );
      })()}
      {/* Modal: Vista previa y aprobación de CAP */}
      {capTarget && capTarget.capDocument && (
        <CapPreviewModal
          document={capTarget.capDocument}
          professionalName={`${capTarget.firstName} ${capTarget.lastName}`}
          onClose={() => setCapTargetId(null)}
          adminControls={{
            isAccountUpToDate: true,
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

      {/* Modal: Editar perfil profesional desde Administración */}
      {editProTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-[2px]"
          onClick={() => !savingEditPro && setEditProId(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
              <div>
                <h3 className="text-base font-extrabold text-[#2042a3] dark:text-blue-400">
                  Editar perfil: {editProTarget.firstName} {editProTarget.lastName}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {editProTarget.email || 'Sin correo registrado'}
                </p>
              </div>
              <button
                type="button"
                disabled={savingEditPro}
                onClick={() => setEditProId(null)}
                className="p-1.5 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                aria-label="Cerrar edición"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSaveEditPro}
              className="p-6 space-y-4 overflow-y-auto flex-1"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Nombre
                  </label>
                  <input
                    required
                    type="text"
                    maxLength={60}
                    value={editProFirstName}
                    onChange={(e) => setEditProFirstName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Apellido
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    value={editProLastName}
                    onChange={(e) => setEditProLastName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Nombre del negocio o título
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={editProBusinessName}
                    onChange={(e) => setEditProBusinessName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    De: (opcional)
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={editProOwnerLabel}
                    onChange={(e) => setEditProOwnerLabel(e.target.value)}
                    placeholder="Ej: Carlos Ramírez"
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    WhatsApp principal
                  </label>
                  <input
                    type="tel"
                    maxLength={40}
                    value={editProWhatsapp}
                    onChange={(e) => setEditProWhatsapp(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm tabular-nums focus:border-[#2042a3] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Segundo WhatsApp
                  </label>
                  <input
                    type="tel"
                    maxLength={40}
                    value={editProWhatsapp2}
                    onChange={(e) => setEditProWhatsapp2(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm tabular-nums focus:border-[#2042a3] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Teléfono fijo
                  </label>
                  <input
                    type="tel"
                    maxLength={40}
                    value={editProLandline}
                    onChange={(e) => setEditProLandline(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm tabular-nums focus:border-[#2042a3] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Página web / Linktree / portfolio
                  </label>
                  <input
                    type="text"
                    maxLength={300}
                    value={editProWebsite}
                    onChange={(e) => setEditProWebsite(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Dirección / Taller (opcional)
                  </label>
                  <input
                    type="text"
                    maxLength={200}
                    value={editProAddress}
                    onChange={(e) => setEditProAddress(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Descripción / Biografía
                </label>
                <textarea
                  rows={3}
                  maxLength={1200}
                  value={editProBio}
                  onChange={(e) => setEditProBio(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Zonas de trabajo
                </label>
                <ZonesMultiSelect selected={editProZones} onChange={setEditProZones} />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Oficios / Categorías
                </label>
                <CategoriesCheckboxSelector
                  selected={editProCategories}
                  onChange={setEditProCategories}
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  disabled={savingEditPro}
                  onClick={() => setEditProId(null)}
                  className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingEditPro}
                  className="px-5 py-2 rounded-lg bg-[#2042a3] text-white text-xs font-bold hover:bg-[#17317c] disabled:opacity-60"
                >
                  {savingEditPro ? 'Guardando...' : 'Guardar cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Confirmar eliminación de cuenta desde Administración */}
      {deleteProTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-[2px]"
          onClick={() => !deletingPro && setDeleteProId(null)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-red-200 dark:border-red-900 shadow-2xl p-6 space-y-4 animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-extrabold text-red-700 dark:text-red-400">
                  ¿Eliminar este perfil?
                </h3>
                <p className="text-sm font-bold text-slate-900 dark:text-white mt-1 truncate">
                  {deleteProTarget.firstName} {deleteProTarget.lastName}
                  {deleteProTarget.businessName && ` · ${deleteProTarget.businessName}`}
                </p>
                {deleteProTarget.email && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {deleteProTarget.email}
                  </p>
                )}
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Esta acción borrará definitivamente el perfil público, los datos privados, la galería
              y el certificado CAP (si tuviera) de la base de datos.{' '}
              <strong>No se puede deshacer.</strong>
            </p>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={deletingPro}
                onClick={() => setDeleteProId(null)}
                className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deletingPro}
                onClick={handleConfirmDeletePro}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700 disabled:opacity-60 inline-flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{deletingPro ? 'Eliminando...' : 'Eliminar cuenta'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
