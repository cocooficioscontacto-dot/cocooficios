import { useState, useEffect } from 'react';
import {
  ExternalLink,
  MessageCircle,
  ShieldCheck,
  UserCog,
  Copy,
  Check,
  CreditCard,
  AlertTriangle,
  Bell,
  X,
  Eye,
  EyeOff,
  KeyRound,
  Upload,
  FileText,
  Trash2,
  Clock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  buildWhatsappUrl,
  formatARS,
  formatDateES,
  formatFileSize,
  getFreeTrialStatus,
  isPremiumVerified,
  isValidReviewKeyword,
  readCapDocumentAsDataUrl,
} from '../utils/format';
import {
  VerifiedPremiumBadge,
  StandardProfileBadge,
} from './VerificationBadge';
import { CapPreviewModal } from './CapPreviewModal';
import {
  ZonesMultiSelect,
  CategoriesCheckboxSelector,
  ProfilePhotoUploader,
  GalleryUploader,
  ScheduleBuilder,
  PaymentMethodsField,
  BudgetPolicySelect,
  ToggleSwitch,
} from './ProfileFormFields';

export function DashboardView() {
  const {
    currentProfessional,
    updateProfessional,
    uploadCapDocument,
    deleteCapDocument,
    deleteProfessionalAccount,
    loadProfessionalGallery,
    markAdminMessagesRead,
    subscriptionConfig,
    navigate,
    showToast,
  } = useApp();

  const [businessName, setBusinessName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [bio, setBio] = useState('');
  const [workingZones, setWorkingZones] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [address, setAddress] = useState('');
  const [schedules, setSchedules] = useState(currentProfessional?.schedules || []);
  const [paymentMethods, setPaymentMethods] = useState(
    currentProfessional?.paymentMethods || []
  );
  const [budgetPolicy, setBudgetPolicy] = useState(
    currentProfessional?.budgetPolicy || 'Presupuesto sin cargo'
  );
  const [issuesInvoice, setIssuesInvoice] = useState(false);
  const [service24h, setService24h] = useState(false);
  const [profileImage, setProfileImage] = useState<string | undefined>(undefined);
  const [gallery, setGallery] = useState<string[]>([]);
  const [instagram, setInstagram] = useState('');
  const [facebook, setFacebook] = useState('');
  const [reviewKeyword, setReviewKeyword] = useState('');
  const [showKeyword, setShowKeyword] = useState(false);

  // Datos personales modal
  const [showPersonalModal, setShowPersonalModal] = useState(false);
  const [pFirstName, setPFirstName] = useState('');
  const [pLastName, setPLastName] = useState('');
  const [pEmail, setPEmail] = useState('');
  const [pPhone, setPPhone] = useState('');
  const [pWhatsapp, setPWhatsapp] = useState('');

  // Confirmación eliminar cuenta
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [copiedField, setCopiedField] = useState<'cbu' | 'alias' | 'keyword' | null>(null);
  const [showCapPreview, setShowCapPreview] = useState(false);
  const [uploadingCap, setUploadingCap] = useState(false);

  const syncFormFromProfessional = () => {
    if (!currentProfessional) return;
    setBusinessName(currentProfessional.businessName);
    setWhatsapp(currentProfessional.whatsapp || currentProfessional.phone || '');
    setBio(currentProfessional.bio);
    setWorkingZones(currentProfessional.workingZones);
    setCategories(currentProfessional.categories);
    setAddress(currentProfessional.address);
    setSchedules(currentProfessional.schedules);
    setPaymentMethods(currentProfessional.paymentMethods);
    setBudgetPolicy(currentProfessional.budgetPolicy);
    setIssuesInvoice(currentProfessional.issuesInvoice);
    setService24h(currentProfessional.service24h);
    setProfileImage(currentProfessional.profileImage);
    setGallery(currentProfessional.gallery);
    setInstagram(currentProfessional.instagram);
    setFacebook(currentProfessional.facebook);
    setReviewKeyword(currentProfessional.reviewKeyword || '');

    setPFirstName(currentProfessional.firstName);
    setPLastName(currentProfessional.lastName);
    setPEmail(currentProfessional.email);
    setPPhone(currentProfessional.phone);
    setPWhatsapp(currentProfessional.whatsapp);
  };

  useEffect(() => {
    syncFormFromProfessional();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentProfessional?.id]);

  useEffect(() => {
    if (currentProfessional && !currentProfessional.galleryLoaded) {
      void loadProfessionalGallery(currentProfessional.id);
    }
  }, [currentProfessional?.id, currentProfessional?.galleryLoaded, loadProfessionalGallery]);

  useEffect(() => {
    if (currentProfessional?.galleryLoaded) {
      setGallery(currentProfessional.gallery.slice(0, 2));
    }
  }, [currentProfessional?.id, currentProfessional?.galleryLoaded, currentProfessional?.gallery]);

  if (!currentProfessional) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">
          Iniciá sesión para ver tu panel
        </h1>
        <button
          type="button"
          onClick={() => navigate({ page: 'auth', mode: 'login' })}
          className="px-6 py-3 rounded-xl bg-[#2042a3] text-white font-bold text-sm hover:bg-[#17317c]"
        >
          Iniciar sesión
        </button>
      </div>
    );
  }

  const unreadMessages = currentProfessional.adminMessages.filter((m) => !m.read);

  const handleCopy = (value: string, field: 'cbu' | 'alias' | 'keyword') => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedField(field);
    showToast(
      field === 'keyword'
        ? 'Palabra clave copiada al portapapeles.'
        : `${field.toUpperCase()} copiado al portapapeles.`
    );
    window.setTimeout(() => setCopiedField(null), 1800);
  };

  const trimmedKeyword = reviewKeyword.trim();
  const isKeywordInvalid = trimmedKeyword.length > 0 && !isValidReviewKeyword(trimmedKeyword);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (isKeywordInvalid) {
      showToast(
        'La palabra clave para reseñas solo puede contener letras y números (sin símbolos ni espacios).',
        'error'
      );
      return;
    }
    updateProfessional(currentProfessional.id, {
      businessName: businessName.trim() || `${currentProfessional.firstName} ${currentProfessional.lastName}`,
      whatsapp: whatsapp.trim(),
      bio: bio.slice(0, 1500),
      workingZones,
      baseCity: workingZones[0] || currentProfessional.baseCity,
      categories,
      address: address.trim(),
      schedules,
      paymentMethods,
      budgetPolicy,
      issuesInvoice,
      service24h,
      profileImage,
      gallery,
      instagram: instagram.trim(),
      facebook: facebook.trim(),
      reviewKeyword: trimmedKeyword,
      onboardingCompleted: true,
    });
    showToast('Tu perfil fue guardado correctamente.');
  };

  const handleCancelEdit = () => {
    syncFormFromProfessional();
    showToast('Cambios descartados.', 'info');
  };

  const handleSavePersonal = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfessional(currentProfessional.id, {
      firstName: pFirstName.trim(),
      lastName: pLastName.trim(),
      email: pEmail.trim().toLowerCase(),
      phone: pPhone.trim(),
      whatsapp: pWhatsapp.trim(),
    });
    setShowPersonalModal(false);
    showToast('Datos personales actualizados.');
  };

  const statusTone =
    currentProfessional.subscriptionStatus === 'Al día' ||
    currentProfessional.subscriptionStatus === 'Mes gratis activo'
      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
      : currentProfessional.subscriptionStatus === 'Pendiente'
        ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
        : 'bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-900 text-red-800 dark:text-red-300';

  const trialStatus = getFreeTrialStatus(currentProfessional.registeredAt);
  const showTrialExpiredBanner =
    (currentProfessional.subscriptionStatus === 'Mes gratis activo' && trialStatus.isExpired) ||
    (currentProfessional.subscriptionStatus === 'Pendiente' &&
      !currentProfessional.visible &&
      trialStatus.isExpired);
  const showTrialCountdownBanner =
    currentProfessional.subscriptionStatus === 'Mes gratis activo' && !trialStatus.isExpired;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 animate-fade-in space-y-8">
      {/* Aviso de mes de prueba gratis vencido o por vencer */}
      {showTrialExpiredBanner && (
        <div className="rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-sm text-red-900 dark:text-red-200">
              <p className="font-extrabold">Se cumplió tu mes de prueba gratis</p>
              <p className="text-xs leading-relaxed text-red-800 dark:text-red-300">
                Tu perfil pasó automáticamente a <strong>modo invisible</strong> en las búsquedas.
                Para volver a figurar visible en COCO OFICIOS, enviá tu comprobante de pago por
                WhatsApp o correo electrónico y lo reactivamos apenas lo recibamos.
              </p>
            </div>
          </div>
          <a
            href={buildWhatsappUrl(
              subscriptionConfig.adminWhatsapp,
              `Hola! Soy ${currentProfessional.firstName} ${currentProfessional.lastName}. Se cumplió mi mes de prueba gratis en COCO OFICIOS y envío mi comprobante de pago para reactivar mi perfil.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Enviar comprobante</span>
          </a>
        </div>
      )}

      {showTrialCountdownBanner && (
        <div
          className={`rounded-2xl border px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm ${
            trialStatus.daysRemaining <= 7
              ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
              : 'bg-[#eef2fc] dark:bg-slate-800/80 border-[#2042a3]/20 dark:border-blue-500/30 text-[#2042a3] dark:text-blue-300'
          }`}
        >
          <span className="inline-flex items-center gap-2 font-semibold">
            <Clock className="w-4 h-4 shrink-0" />
            <span>
              Te {trialStatus.daysRemaining === 1 ? 'queda' : 'quedan'}{' '}
              <strong className="tabular-nums">
                {trialStatus.daysRemaining} {trialStatus.daysRemaining === 1 ? 'día' : 'días'}
              </strong>{' '}
              de tu mes de prueba gratis
              {trialStatus.expiresAtIso ? ` (vence el ${formatDateES(trialStatus.expiresAtIso)})` : ''}.
            </span>
          </span>
        </div>
      )}

      {/* Mensajes internos del Administrador */}
      {currentProfessional.adminMessages.length > 0 && unreadMessages.length > 0 && (
        <div className="rounded-2xl bg-[#eef2fc] dark:bg-slate-800/80 border border-[#2042a3]/25 dark:border-blue-500/30 p-5 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-[#2042a3] dark:text-blue-400 font-bold text-sm">
              <Bell className="w-4.5 h-4.5" />
              <span>Avisos de COCO-OFICIOS ({unreadMessages.length})</span>
            </div>
            <button
              type="button"
              onClick={() => markAdminMessagesRead(currentProfessional.id)}
              className="text-xs font-semibold text-[#2042a3] dark:text-blue-400 hover:underline"
            >
              Marcar como leídos
            </button>
          </div>
          <div className="space-y-2">
            {unreadMessages.map((msg) => (
              <div
                key={msg.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-800 dark:text-slate-100"
              >
                <p>{msg.text}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                  {formatDateES(msg.date)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BANNER SUPERIOR */}
      <section className="bg-[#2042a3] text-white rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-white/85">
            <span>
              Hola, {currentProfessional.firstName} {currentProfessional.lastName}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              {currentProfessional.visible ? (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>Perfil visible al público</span>
                </>
              ) : (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Perfil oculto temporalmente</span>
                </>
              )}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-snug">
            Recordá tener tu perfil completo. Un perfil completo con fotos reales atrae un
            80% más de clientes.
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() =>
              navigate({ page: 'profile', professionalId: currentProfessional.id })
            }
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-[#2042a3] font-bold text-sm hover:bg-slate-100 transition-colors whitespace-nowrap"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Ver mi perfil público</span>
          </button>
          
        </div>
      </section>

      {/* GRID PRINCIPAL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* COLUMNA LATERAL: Ayuda, Seguridad, Suscripción */}
        <aside className="lg:col-span-4 space-y-6 order-1 lg:order-2">
          {/* Tarjeta Suscripción y Pagos (solo visible para el profesional) */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#2042a3] dark:text-blue-400 flex items-center gap-2">
                <CreditCard className="w-4.5 h-4.5" />
                <span>Suscripción y Pagos</span>
              </h2>
            </div>

            <div className={`px-3.5 py-2.5 rounded-xl border text-sm font-bold ${statusTone}`}>
              Estado: {currentProfessional.subscriptionStatus}
            </div>

            <div className="space-y-1">
              <p className="text-xs text-slate-500 dark:text-slate-400">Cuota mensual vigente</p>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                {formatARS(subscriptionConfig.monthlyPrice)}{' '}
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {subscriptionConfig.currency} / mes
                </span>
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pt-1">
                Primer mes gratis. El vencimiento es{' '}
                <strong className="text-slate-900 dark:text-white">{subscriptionConfig.dueWindowText}</strong>. Una vez que transferís,
                enviá tu comprobante por WhatsApp para mantener tu perfil visible.
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-3 text-xs">
              <div>
                <p className="text-slate-500 dark:text-slate-400">Banco / Billetera</p>
                <p className="font-semibold text-slate-900 dark:text-white">{subscriptionConfig.bankName}</p>
              </div>
              <div>
                <p className="text-slate-500 dark:text-slate-400">Titular</p>
                <p className="font-semibold text-slate-900 dark:text-white">
                  {subscriptionConfig.accountHolder}
                </p>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-slate-500 dark:text-slate-400">CBU / CVU</p>
                  <p className="font-bold text-slate-900 dark:text-white tabular-nums truncate">
                    {subscriptionConfig.cbu}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(subscriptionConfig.cbu, 'cbu')}
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-[#2042a3] dark:text-blue-400 hover:bg-[#eef2fc] dark:hover:bg-slate-700 shrink-0"
                  aria-label="Copiar CBU"
                >
                  {copiedField === 'cbu' ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-slate-500 dark:text-slate-400">Alias</p>
                  <p className="font-bold text-slate-900 dark:text-white truncate">
                    {subscriptionConfig.alias}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(subscriptionConfig.alias, 'alias')}
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-[#2042a3] dark:text-blue-400 hover:bg-[#eef2fc] dark:hover:bg-slate-700 shrink-0"
                  aria-label="Copiar Alias"
                >
                  {copiedField === 'alias' ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <a
              href={buildWhatsappUrl(
                subscriptionConfig.adminWhatsapp,
                `Hola! Soy ${currentProfessional.firstName} ${currentProfessional.lastName} (${currentProfessional.email}). Envío comprobante de mi cuota mensual (${formatARS(subscriptionConfig.monthlyPrice)} ${subscriptionConfig.currency}) en COCO-OFICIOS.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#2042a3] text-white font-bold text-sm hover:bg-[#17317c] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Enviar comprobante por WhatsApp</span>
            </a>
          </section>

          {/* Seguridad y Confianza — Resumen de Verificación Premium */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3.5">
            <div className="flex items-center gap-2 text-[#2042a3] dark:text-blue-400">
              <ShieldCheck className="w-5 h-5 shrink-0" />
              <h2 className="text-base font-bold">Seguridad y Confianza</h2>
            </div>

            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Insignia actual
              </span>
              {isPremiumVerified(currentProfessional) ? (
                <VerifiedPremiumBadge />
              ) : (
                <StandardProfileBadge />
              )}
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {currentProfessional.capDocument
                ? currentProfessional.verificationStatus === 'Verificado' &&
                  currentProfessional.subscriptionStatus === 'Al día'
                  ? '¡Tu CAP está aprobado y tu cuenta al día! Figurás con prioridad en los primeros lugares.'
                  : currentProfessional.verificationStatus === 'Rechazado'
                    ? 'Tu CAP necesita ser reemplazado. Revisá la observación en el editor de tu perfil.'
                    : 'Ya recibimos tu CAP. Administración lo revisará para activar tu insignia Verificado Premium.'
                : 'Cargá tu Certificado de Antecedentes Penales (CAP) en el editor de perfil para solicitar la insignia Verificado Premium y generar mayor confianza en tus clientes.'}
            </p>

            <button
              type="button"
              onClick={() => {
                document
                  .getElementById('cap-editor-section')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }}
              className="inline-flex text-xs font-bold text-[#2042a3] dark:text-blue-400 hover:underline"
            >
              {currentProfessional.capDocument
                ? 'Gestionar mi CAP en el editor →'
                : 'Subir mi CAP en el editor →'}
            </button>
          </section>

          {/* Ayuda por WhatsApp */}
          <section className="bg-[#eef2fc] dark:bg-slate-800/80 border border-[#2042a3]/20 dark:border-blue-500/30 rounded-2xl p-6 space-y-2.5">
            <h2 className="text-base font-bold text-[#2042a3] dark:text-blue-300">
              ¿Necesitás ayuda con tu perfil?
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              Si querés actualizar fotos, sumar un oficio o tenés dudas con tu cuenta,
              escribinos directo.
            </p>
            <a
              href={buildWhatsappUrl(
                subscriptionConfig.adminWhatsapp,
                `Hola! Soy ${currentProfessional.firstName} y necesito asistencia con mi perfil en COCO-OFICIOS.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#2042a3] dark:text-blue-400 hover:underline pt-1"
            >
              <span>Hablar por WhatsApp →</span>
            </a>
          </section>
        </aside>

        {/* COLUMNA PRINCIPAL: Editor Completo del Perfil + Zona de Peligro */}
        <div className="lg:col-span-8 space-y-8 order-2 lg:order-1">
          <form
            onSubmit={handleSaveProfile}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6"
          >
            <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-xl font-extrabold text-[#2042a3] dark:text-blue-400">
                Editor de mi perfil público
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Todos los cambios que guardes se reflejan al instante en el buscador.
              </p>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                Nombre del negocio o título profesional
              </label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                Número de WhatsApp (visible en tu perfil público)
              </label>
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="Ej: 3549521840 o +54 9 3549 521840"
                className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm tabular-nums focus:border-[#2042a3] focus:outline-none"
              />
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-snug">
                Las personas verán este número en tu perfil público y podrán escribirte directo por WhatsApp.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-bold text-slate-800 dark:text-slate-200">Sobre mí</label>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                  {bio.length} / 1500
                </span>
              </div>
              <textarea
                rows={5}
                maxLength={1500}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                Zonas de trabajo
              </label>
              <ZonesMultiSelect selected={workingZones} onChange={setWorkingZones} />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                Oficios / Categorías
              </label>
              <CategoriesCheckboxSelector selected={categories} onChange={setCategories} />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                Dirección / Taller (opcional)
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Dejalo en blanco si solo trabajás a domicilio"
                className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-2">
                Días y horarios de atención
              </label>
              <ScheduleBuilder schedules={schedules} onChange={setSchedules} />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-2">
                Medios de pago
              </label>
              <PaymentMethodsField
                selected={paymentMethods}
                onChange={setPaymentMethods}
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                Política de presupuesto
              </label>
              <BudgetPolicySelect value={budgetPolicy} onChange={setBudgetPolicy} />
            </div>

            <div className="space-y-3">
              <ToggleSwitch
                checked={issuesInvoice}
                onChange={setIssuesInvoice}
                label="Emito factura (comprobante oficial)"
                description="Mostrá en tu perfil que entregás comprobante oficial."
              />
              <ToggleSwitch
                checked={service24h}
                onChange={setService24h}
                label="Urgencias 24hs"
                description="Destacá disponibilidad para emergencias fuera del horario comercial."
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-2">
                Foto de perfil o logo
              </label>
              <ProfilePhotoUploader value={profileImage} onChange={setProfileImage} />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-2">
                Galería de trabajos (hasta 2 imágenes livianas)
              </label>
              <GalleryUploader images={gallery} onChange={setGallery} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  Instagram
                </label>
                <input
                  type="text"
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                  placeholder="@usuario"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  Facebook
                </label>
                <input
                  type="text"
                  value={facebook}
                  onChange={(e) => setFacebook(e.target.value)}
                  placeholder="Página de Facebook"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                />
              </div>
            </div>

            {/* Palabra clave para habilitar reseñas */}
            <div className="rounded-xl bg-[#eef2fc]/70 dark:bg-slate-800/70 border border-[#2042a3]/20 dark:border-blue-500/30 p-5 space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#2042a3] text-white flex items-center justify-center shrink-0 mt-0.5">
                  <KeyRound className="w-4.5 h-4.5" />
                </div>
                <div className="min-w-0">
                  <label
                    htmlFor="dashboard-review-keyword"
                    className="block text-sm font-bold text-[#2042a3] dark:text-blue-300"
                  >
                    Palabra clave para habilitar reseñas
                  </label>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    Para evitar reseñas falsas o de la competencia, las calificaciones en tu perfil
                    solo se habilitan cuando el cliente ingresa esta palabra clave. Pasásela al
                    finalizar cada trabajo; podés cambiarla cuando quieras.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1 min-w-0">
                  <input
                    id="dashboard-review-keyword"
                    type={showKeyword ? 'text' : 'password'}
                    value={reviewKeyword}
                    onChange={(e) => setReviewKeyword(e.target.value)}
                    placeholder="Ej: OBRA2026 o Juan123"
                    autoComplete="off"
                    spellCheck={false}
                    className={`w-full pl-3.5 pr-10 py-2.5 rounded-lg bg-white dark:bg-slate-900 border text-slate-900 dark:text-white text-sm font-semibold focus:outline-none ${
                      isKeywordInvalid
                        ? 'border-red-500 focus:border-red-500'
                        : 'border-slate-300 dark:border-slate-600 focus:border-[#2042a3]'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowKeyword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    aria-label={showKeyword ? 'Ocultar palabra clave' : 'Mostrar palabra clave'}
                    title={showKeyword ? 'Ocultar' : 'Mostrar'}
                  >
                    {showKeyword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <button
                  type="button"
                  disabled={!trimmedKeyword || isKeywordInvalid}
                  onClick={() => handleCopy(trimmedKeyword, 'keyword')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-bold text-[#2042a3] dark:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed shrink-0 transition-colors"
                >
                  {copiedField === 'keyword' ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Copiada</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
              </div>

              {isKeywordInvalid ? (
                <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                  Solo se permiten letras y números (sin símbolos ni espacios).
                </p>
              ) : trimmedKeyword ? (
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  Reseñas habilitadas con palabra clave · Válida en mayúsculas o minúsculas.
                </p>
              ) : (
                <p className="text-xs font-medium text-amber-800 dark:text-amber-300">
                  Mientras esté vacía, nadie podrá dejar reseñas en tu perfil público.
                </p>
              )}
            </div>

            {/* Certificado de Antecedentes Penales (CAP) — dentro del Editor de Perfil */}
            <div
              id="cap-editor-section"
              className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-5 space-y-4 scroll-mt-24"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div className="w-9 h-9 rounded-lg bg-[#2042a3] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <ShieldCheck className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#2042a3] dark:text-blue-300">
                      Certificado de Antecedentes Penales (CAP)
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      Subí tu CAP para que administración lo revise. Una vez comprobado y con tu
                      cuenta <strong>Al día</strong>, te otorgamos la insignia{' '}
                      <strong>Verificado Premium</strong> y prioridad en los primeros lugares.
                    </p>
                  </div>
                </div>
                <div className="shrink-0">
                  {isPremiumVerified(currentProfessional) ? (
                    <VerifiedPremiumBadge />
                  ) : (
                    <StandardProfileBadge />
                  )}
                </div>
              </div>

              {currentProfessional.subscriptionStatus !== 'Al día' && (
                <div className="px-3.5 py-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs font-medium text-amber-800 dark:text-amber-300 leading-snug">
                  Tu cuenta figura como «{currentProfessional.subscriptionStatus}». Podés subir tu
                  CAP ahora; cuando tu cuenta esté «Al día» y administración verifique el
                  documento, pasarás a <strong>Verificado Premium</strong>.
                </div>
              )}

              {currentProfessional.verificationStatus === 'Rechazado' &&
                currentProfessional.capReviewNote && (
                  <div className="px-3.5 py-2.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-800 dark:text-red-300 leading-snug">
                    <strong>Observación de administración:</strong>{' '}
                    {currentProfessional.capReviewNote}
                  </div>
                )}

              {currentProfessional.capDocument ? (
                <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    <FileText className="w-6 h-6 text-[#2042a3] dark:text-blue-400 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {currentProfessional.capDocument.fileName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                        {formatFileSize(currentProfessional.capDocument.sizeBytes)} · Cargado el{' '}
                        {formatDateES(currentProfessional.capDocument.uploadedAt)}
                      </p>
                      <p
                        className={`text-xs font-semibold mt-1 ${
                          currentProfessional.verificationStatus === 'Verificado' &&
                          currentProfessional.subscriptionStatus === 'Al día'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : currentProfessional.verificationStatus === 'Rechazado'
                              ? 'text-red-600 dark:text-red-400'
                              : 'text-[#2042a3] dark:text-blue-400'
                        }`}
                      >
                        Estado:{' '}
                        {currentProfessional.verificationStatus === 'Verificado'
                          ? currentProfessional.subscriptionStatus === 'Al día'
                            ? 'Aprobado — Verificado Premium activo'
                            : 'Aprobado (esperando cuenta «Al día»)'
                          : currentProfessional.verificationStatus === 'Rechazado'
                            ? 'Rechazado — subí un nuevo archivo'
                            : 'En revisión por administración'}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowCapPreview(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#2042a3] hover:text-[#2042a3] dark:hover:text-blue-400"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Ver</span>
                    </button>
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#eef2fc] dark:bg-slate-700 text-xs font-bold text-[#2042a3] dark:text-blue-300 hover:bg-[#dfe7f9] dark:hover:bg-slate-600 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingCap ? 'Cargando...' : 'Reemplazar'}</span>
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,application/pdf,image/*"
                        disabled={uploadingCap}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setUploadingCap(true);
                          try {
                            const doc = await readCapDocumentAsDataUrl(file);
                            await uploadCapDocument(currentProfessional.id, doc);
                            showToast('CAP actualizado en la nube. Quedó pendiente de revisión por administración.');
                          } catch (err) {
                            showToast(
                              err instanceof Error ? err.message : 'No se pudo cargar el archivo.',
                              'error'
                            );
                          } finally {
                            setUploadingCap(false);
                            e.target.value = '';
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteCapDocument(currentProfessional.id);
                        showToast('Certificado eliminado de tu perfil.', 'info');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-red-200 dark:border-red-900 bg-white dark:bg-slate-900 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Eliminar</span>
                    </button>
                  </div>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 hover:border-[#2042a3] dark:hover:border-blue-400 bg-white dark:bg-slate-900 px-5 py-6 text-center cursor-pointer transition-colors">
                  <Upload className="w-7 h-7 text-[#2042a3] dark:text-blue-400" />
                  <div>
                    <p className="text-sm font-bold text-[#2042a3] dark:text-blue-400">
                      {uploadingCap
                        ? 'Cargando documento...'
                        : 'Hacé clic para cargar tu Certificado de Antecedentes Penales (CAP)'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Formatos admitidos: PDF, JPG, PNG, WebP, DOC o DOCX · Máx. 650 KB (imágenes se optimizan automáticamente)
                    </p>
                  </div>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,application/pdf,image/*"
                    disabled={uploadingCap}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploadingCap(true);
                      try {
                        const doc = await readCapDocumentAsDataUrl(file);
                        await uploadCapDocument(currentProfessional.id, doc);
                        showToast(
                          'CAP cargado en la nube. Administración lo revisará para otorgarte Verificado Premium.'
                        );
                      } catch (err) {
                        showToast(
                          err instanceof Error ? err.message : 'No se pudo cargar el archivo.',
                          'error'
                        );
                      } finally {
                        setUploadingCap(false);
                        e.target.value = '';
                      }
                    }}
                    className="hidden"
                  />
                </label>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <span>Este documento es privado: solo lo ves vos y el administrador.</span>
                <a
                  href={buildWhatsappUrl(
                    subscriptionConfig.adminWhatsapp,
                    `Hola! Soy ${currentProfessional.firstName} ${currentProfessional.lastName} y ya cargué mi CAP para solicitar la insignia Verificado Premium en COCO-OFICIOS.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-[#2042a3] dark:text-blue-400 hover:underline"
                >
                  Consultar por WhatsApp →
                </a>
              </div>
            </div>

            <div className="pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleCancelEdit}
                className="px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-[#2042a3] text-white font-bold text-sm hover:bg-[#17317c] transition-colors"
              >
                Guardar Perfil
              </button>
            </div>
          </form>

          {/* Zona de Peligro */}
          <section className="rounded-2xl border border-red-200 dark:border-red-900 bg-red-50/60 dark:bg-red-950/25 p-6 sm:p-7 space-y-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-base font-extrabold text-red-800 dark:text-red-300">Zona de Peligro</h2>
                <p className="text-sm text-red-900/80 dark:text-red-200/80 mt-1 leading-relaxed">
                  Al eliminar tu cuenta se borrarán permanentemente tus datos, reseñas, fotos
                  y configuraciones de <strong>COCO-OFICIOS</strong>. Esta acción no se
                  puede deshacer.
                </p>
              </div>
            </div>
            <div>
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="px-5 py-2.5 rounded-xl bg-red-600 text-white font-bold text-sm hover:bg-red-700 transition-colors"
              >
                Eliminar mi cuenta
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Modal: Cambiar datos personales */}
      {showPersonalModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
          onClick={() => setShowPersonalModal(false)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-[#2042a3] dark:text-blue-400">Datos personales</h3>
              <button
                type="button"
                onClick={() => setShowPersonalModal(false)}
                className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSavePersonal} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Nombre
                  </label>
                  <input
                    required
                    type="text"
                    value={pFirstName}
                    onChange={(e) => setPFirstName(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Apellido
                  </label>
                  <input
                    required
                    type="text"
                    value={pLastName}
                    onChange={(e) => setPLastName(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Email
                </label>
                <input
                  required
                  type="email"
                  value={pEmail}
                  onChange={(e) => setPEmail(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Teléfono personal
                </label>
                <input
                  type="tel"
                  value={pPhone}
                  onChange={(e) => setPPhone(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  WhatsApp público para clientes
                </label>
                <input
                  required
                  type="tel"
                  value={pWhatsapp}
                  onChange={(e) => setPWhatsapp(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPersonalModal(false)}
                  className="px-4 py-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#2042a3] text-white text-sm font-bold hover:bg-[#17317c]"
                >
                  Guardar cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal confirmación eliminar cuenta */}
      {showDeleteConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
          onClick={() => setShowDeleteConfirm(false)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-extrabold text-red-700 dark:text-red-400">
              ¿Seguro que querés eliminar tu cuenta?
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Se eliminarán definitivamente tu perfil, tus fotos, reseñas y configuraciones
              de <strong>COCO-OFICIOS</strong>. No vas a poder recuperarlos.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-sm hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  deleteProfessionalAccount(currentProfessional.id);
                }}
                className="px-5 py-2.5 rounded-lg bg-red-600 text-white font-bold text-sm hover:bg-red-700"
              >
                Sí, eliminar cuenta
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal vista previa de CAP */}
      {showCapPreview && currentProfessional.capDocument && (
        <CapPreviewModal
          document={currentProfessional.capDocument}
          professionalName={`${currentProfessional.firstName} ${currentProfessional.lastName}`}
          onClose={() => setShowCapPreview(false)}
        />
      )}
    </div>
  );
}
