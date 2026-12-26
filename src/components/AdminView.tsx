import { useState } from 'react';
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
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ADMIN_CREDENTIALS, SUGGESTED_TAGS } from '../data/seedData';
import { SubscriptionStatus } from '../types';
import {
  buildWhatsappUrl,
  formatARS,
  formatDateES,
  getCategoryIcon,
  readImageAsDataUrl,
} from '../utils/format';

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
      <div className="w-24 aspect-[4/3] rounded-lg border border-slate-200 bg-white overflow-hidden flex items-center justify-center shrink-0">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt="Vista previa de categoría"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-[#eef2fc] flex items-center justify-center text-[#2042a3]">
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
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#eef2fc] text-[#2042a3] text-xs font-bold hover:bg-[#dfe7f9] cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5" />
            <span>{imageUrl ? 'Reemplazar imagen' : 'Subir imagen'}</span>
            <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
          </label>
          {imageUrl && (
            <button
              type="button"
              onClick={() => onChange(undefined)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 bg-white text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Eliminar imagen</span>
            </button>
          )}
        </div>
        <p className="text-[11px] text-slate-500">
          JPG, PNG o WebP (máx. 5 MB). Formato recomendado 4:3. Si no cargás imagen, se muestra un ícono.
        </p>
      </div>
    </div>
  );
}

export function AdminView() {
  const {
    isAdminAuthenticated,
    loginAdmin,
    logoutAdmin,
    navigate,
    professionals,
    categories,
    cities,
    zoneSuggestions,
    subscriptionConfig,
    toggleProfessionalVisibility,
    setProfessionalSubscriptionStatus,
    toggleProfessionalTag,
    sendAdminMessage,
    addCategory,
    updateCategory,
    deleteCategory,
    addCity,
    updateCity,
    deleteCity,
    updateSubscriptionConfig,
  } = useApp();

  // Estado Login Admin
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Tabs del panel
  const [activeTab, setActiveTab] = useState<'pros' | 'taxonomy' | 'subscription'>('pros');
  const [proFilter, setProFilter] = useState('');

  // Modal mensaje interno
  const [messageTargetId, setMessageTargetId] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');

  // Modal etiquetas
  const [tagTargetId, setTagTargetId] = useState<string | null>(null);
  const [customTag, setCustomTag] = useState('');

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

  // Form suscripción
  const [price, setPrice] = useState(String(subscriptionConfig.monthlyPrice));
  const [cbu, setCbu] = useState(subscriptionConfig.cbu);
  const [alias, setAlias] = useState(subscriptionConfig.alias);
  const [bankName, setBankName] = useState(subscriptionConfig.bankName);
  const [accountHolder, setAccountHolder] = useState(subscriptionConfig.accountHolder);
  const [adminWa, setAdminWa] = useState(subscriptionConfig.adminWhatsapp);
  const [dueWindow, setDueWindow] = useState(subscriptionConfig.dueWindowText);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (
      username.trim() === ADMIN_CREDENTIALS.username &&
      password === ADMIN_CREDENTIALS.password
    ) {
      loginAdmin();
    } else {
      setLoginError('Usuario o contraseña de administrador incorrectos.');
    }
  };

  if (!isAdminAuthenticated) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 animate-fade-in">
        <button
          type="button"
          onClick={() => navigate({ page: 'home' })}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#2042a3] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al sitio</span>
        </button>

        <div className="bg-white border border-slate-200 rounded-2xl p-7 shadow-lg space-y-5">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#eef2fc] text-[#2042a3] flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-extrabold text-slate-900">
              Acceso Administrador
            </h1>
            <p className="text-xs text-slate-500">
              Panel privado de gestión de COCO-OFICIOS
            </p>
          </div>

          {loginError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Usuario
              </label>
              <input
                required
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#2042a3] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Contraseña
              </label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#2042a3] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-[#2042a3] text-white font-bold text-sm hover:bg-[#17317c] transition-colors"
            >
              Ingresar al panel
            </button>
          </form>

          {/* Nota discreta para entorno demo editable en seedData.ts */}
          <p className="text-[11px] text-center text-slate-400">
            Clave demo configurable en <code>src/data/seedData.ts</code> ({ADMIN_CREDENTIALS.username} / {ADMIN_CREDENTIALS.password})
          </p>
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-bold text-[#2042a3] mb-1">Panel de Administración</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Gestión de COCO-OFICIOS
          </h1>
          <p className="text-sm text-slate-600 mt-1 tabular-nums">
            {professionals.length} registrados · {visibleCount} visibles ·{' '}
            {categories.length} categorías · {cities.length} ciudades
          </p>
        </div>
        <button
          type="button"
          onClick={logoutAdmin}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" />
          <span>Salir del Admin</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200">
        {[
          { id: 'pros', label: `Profesionales (${professionals.length})` },
          { id: 'taxonomy', label: 'Categorías y Ciudades' },
          { id: 'subscription', label: 'Suscripción y Cobros' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id as typeof activeTab)}
            className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors whitespace-nowrap tabular-nums ${
              activeTab === t.id
                ? 'border-[#2042a3] text-[#2042a3]'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: GESTIÓN DE PROFESIONALES */}
      {activeTab === 'pros' && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <input
              type="text"
              value={proFilter}
              onChange={(e) => setProFilter(e.target.value)}
              placeholder="Buscar por nombre, rubro, email o zona..."
              className="w-full sm:max-w-sm px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#2042a3] focus:outline-none"
            />
            <p className="text-xs text-slate-500">
              Solo los profesionales marcados como <strong>Visible</strong> aparecen en el
              buscador público.
            </p>
          </div>

          <div className="space-y-3">
            {filteredPros.map((pro) => (
              <div
                key={pro.id}
                className={`bg-white border rounded-2xl p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-5 ${
                  pro.visible ? 'border-slate-200' : 'border-amber-200 bg-amber-50/30'
                }`}
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <h3 className="text-base font-bold text-slate-900">
                      {pro.firstName} {pro.lastName}
                    </h3>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="text-xs font-medium text-slate-600 truncate">
                      {pro.businessName}
                    </span>
                    {pro.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs font-bold text-[#2042a3] bg-[#eef2fc] px-2 py-0.5 rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-slate-600">
                    {pro.email} · Tel/WA: {pro.whatsapp || pro.phone || 'Sin dato'} ·
                    Registro: <span className="tabular-nums">{formatDateES(pro.registeredAt)}</span>
                  </p>
                  <p className="text-xs text-slate-700">
                    <strong>Rubros:</strong> {pro.categories.join(', ') || 'Sin asignar'}{' '}
                    <span className="mx-1.5 text-slate-300">|</span>
                    <strong>Zonas:</strong> {pro.workingZones.join(', ') || 'Sin asignar'}
                  </p>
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
                    className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800"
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
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                        : 'bg-slate-100 border-slate-300 text-slate-600 hover:bg-slate-200'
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

                  {/* Etiquetas */}
                  <button
                    type="button"
                    onClick={() => setTagTargetId(pro.id)}
                    className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:border-[#2042a3] hover:text-[#2042a3] inline-flex items-center gap-1.5"
                  >
                    <Tag className="w-3.5 h-3.5" />
                    <span>Etiquetas</span>
                  </button>

                  {/* Mensaje interno */}
                  <button
                    type="button"
                    onClick={() => setMessageTargetId(pro.id)}
                    className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:border-[#2042a3] hover:text-[#2042a3] inline-flex items-center gap-1.5"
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
            ))}
          </div>
        </section>
      )}

      {/* TAB 2: CATEGORÍAS Y CIUDADES */}
      {activeTab === 'taxonomy' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Categorías */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <h2 className="text-lg font-extrabold text-[#2042a3]">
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
              className="space-y-3 p-4 rounded-xl bg-slate-50 border border-slate-200"
            >
              <p className="text-xs font-bold text-slate-700">Agregar nueva categoría</p>
              <input
                required
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="Ej: Herrería"
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm focus:border-[#2042a3] focus:outline-none"
              />
              <input
                type="text"
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                placeholder="Breve descripción..."
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm focus:border-[#2042a3] focus:outline-none"
              />
              <div className="pt-1">
                <p className="text-xs font-semibold text-slate-600 mb-2">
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

            <div className="divide-y divide-slate-100">
              {categories.map((cat) => {
                const CatIcon = getCategoryIcon(cat.iconName);
                return (
                  <div key={cat.id} className="py-3.5 flex items-start justify-between gap-3">
                    {editingCatId === cat.id ? (
                      <div className="flex-1 space-y-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="space-y-2">
                          <label className="block text-xs font-semibold text-slate-600">
                            Nombre
                          </label>
                          <input
                            type="text"
                            value={editCatName}
                            onChange={(e) => setEditCatName(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-sm focus:border-[#2042a3] focus:outline-none"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="block text-xs font-semibold text-slate-600">
                            Descripción breve
                          </label>
                          <input
                            type="text"
                            value={editCatDesc}
                            onChange={(e) => setEditCatDesc(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs focus:border-[#2042a3] focus:outline-none"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="block text-xs font-semibold text-slate-600">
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
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-300"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Cancelar</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-16 aspect-[4/3] rounded-lg border border-slate-200 overflow-hidden bg-[#eef2fc] flex items-center justify-center shrink-0">
                            {cat.imageUrl ? (
                              <img
                                src={cat.imageUrl}
                                alt={cat.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <CatIcon className="w-5 h-5 text-[#2042a3]" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 leading-snug">
                              {cat.name}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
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
                            className="p-2 text-slate-500 hover:text-[#2042a3] rounded-lg hover:bg-slate-100"
                            aria-label={`Editar ${cat.name}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteCategory(cat.id)}
                            className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50"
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
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <h2 className="text-lg font-extrabold text-[#2042a3]">
                Ciudades y zonas ({cities.length})
              </h2>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newCityName.trim()) return;
                  addCity(newCityName, newCityProv);
                  setNewCityName('');
                }}
                className="space-y-3 p-4 rounded-xl bg-slate-50 border border-slate-200"
              >
                <p className="text-xs font-bold text-slate-700">Agregar nueva ciudad</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    required
                    type="text"
                    value={newCityName}
                    onChange={(e) => setNewCityName(e.target.value)}
                    placeholder="Ej: Serrezuela"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm"
                  />
                  <input
                    type="text"
                    value={newCityProv}
                    onChange={(e) => setNewCityProv(e.target.value)}
                    placeholder="Provincia"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm"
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

              <div className="divide-y divide-slate-100">
                {cities.map((city) => (
                  <div key={city.id} className="py-3 flex items-center justify-between gap-3">
                    {editingCityId === city.id ? (
                      <div className="flex-1 flex flex-wrap gap-2 items-center">
                        <input
                          type="text"
                          value={editCityName}
                          onChange={(e) => setEditCityName(e.target.value)}
                          className="flex-1 min-w-[120px] px-2.5 py-1.5 rounded border border-slate-300 text-sm"
                        />
                        <input
                          type="text"
                          value={editCityProv}
                          onChange={(e) => setEditCityProv(e.target.value)}
                          className="w-32 px-2.5 py-1.5 rounded border border-slate-300 text-sm"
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
                          className="p-1.5 rounded bg-slate-200 text-slate-700"
                          aria-label="Cancelar"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{city.name}</p>
                          <p className="text-xs text-slate-500">{city.province}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCityId(city.id);
                              setEditCityName(city.name);
                              setEditCityProv(city.province);
                            }}
                            className="p-2 text-slate-500 hover:text-[#2042a3] rounded-lg hover:bg-slate-100"
                            aria-label={`Editar ${city.name}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteCity(city.id)}
                            className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50"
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
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-3">
                <h3 className="text-sm font-extrabold text-slate-900">
                  Zonas sugeridas por usuarios ({zoneSuggestions.length})
                </h3>
                <div className="space-y-2 text-xs">
                  {zoneSuggestions.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between gap-3 bg-white border border-slate-200 rounded-lg px-3.5 py-2.5"
                    >
                      <div>
                        <p className="font-bold text-slate-900">
                          {s.zoneName} ({s.province})
                        </p>
                        <p className="text-slate-500">
                          Sugerido por {s.suggestedBy} · {formatDateES(s.date)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => addCity(s.zoneName, s.province)}
                        className="text-[#2042a3] font-bold hover:underline shrink-0"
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

      {/* TAB 3: CONFIGURACIÓN DE SUSCRIPCIÓN */}
      {activeTab === 'subscription' && (
        <section className="max-w-2xl bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-xl font-extrabold text-[#2042a3]">
              Configuración de Suscripción
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Estos datos se muestran automáticamente dentro del Dashboard de cada
              profesional registrado.
            </p>
          </div>

          <form onSubmit={handleSaveSubscription} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Precio mensual (ARS)
                </label>
                <input
                  required
                  type="number"
                  min={0}
                  step={500}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm tabular-nums focus:border-[#2042a3] focus:outline-none"
                />
                <p className="text-xs text-slate-500 mt-1 tabular-nums">
                  Vista previa: {formatARS(Number(price) || 0)} ARS
                </p>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Ventana de vencimiento
                </label>
                <input
                  required
                  type="text"
                  value={dueWindow}
                  onChange={(e) => setDueWindow(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#2042a3] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  CBU / CVU
                </label>
                <input
                  required
                  type="text"
                  value={cbu}
                  onChange={(e) => setCbu(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm tabular-nums focus:border-[#2042a3] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Alias
                </label>
                <input
                  required
                  type="text"
                  value={alias}
                  onChange={(e) => setAlias(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#2042a3] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Banco / Billetera
              </label>
              <input
                type="text"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#2042a3] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Titular de la cuenta
              </label>
              <input
                type="text"
                value={accountHolder}
                onChange={(e) => setAccountHolder(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#2042a3] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                WhatsApp receptor de comprobantes
              </label>
              <input
                type="text"
                value={adminWa}
                onChange={(e) => setAdminWa(e.target.value)}
                placeholder="5493549412345"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm tabular-nums focus:border-[#2042a3] focus:outline-none"
              />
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
        </section>
      )}

      {/* Modal: Enviar aviso interno */}
      {messageTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
          onClick={() => setMessageTargetId(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 space-y-4 animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#2042a3]">
                Enviar aviso a {messageTarget.firstName} {messageTarget.lastName}
              </h3>
              <button
                type="button"
                onClick={() => setMessageTargetId(null)}
                className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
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
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#2042a3] focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setMessageTargetId(null)}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700"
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
            className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 space-y-4 animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#2042a3]">
                Etiquetas para {tagTarget.firstName} {tagTarget.lastName}
              </h3>
              <button
                type="button"
                onClick={() => setTagTargetId(null)}
                className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_TAGS.map((tag) => {
                const active = tagTarget.tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleProfessionalTag(tagTarget.id, tag)}
                    className={`px-3 py-2 rounded-lg text-xs font-bold border transition-colors ${
                      active
                        ? 'bg-[#2042a3] border-[#2042a3] text-white'
                        : 'bg-white border-slate-300 text-slate-700 hover:border-[#2042a3]'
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
                className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#eef2fc] text-[#2042a3] text-xs font-bold hover:bg-[#dfe7f9]"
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
    </div>
  );
}
