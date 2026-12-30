import { useState } from 'react';
import { MessageCircle, ArrowRight, ArrowLeft, Check, KeyRound } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PaymentMethod } from '../types';
import { buildWhatsappUrl, formatExternalUrl, isValidReviewKeyword } from '../utils/format';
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

export function OnboardingWizard({ initialStep }: { initialStep: 1 | 2 | 3 }) {
  const { currentProfessional, updateProfessional, navigate, subscriptionConfig, showToast } =
    useApp();

  const [step, setStep] = useState<1 | 2 | 3>(initialStep);

  // Paso 1
  const [whatsapp, setWhatsapp] = useState(
    currentProfessional?.whatsapp || currentProfessional?.phone || ''
  );
  const [whatsapp2, setWhatsapp2] = useState(currentProfessional?.whatsapp2 || '');
  const [landlinePhone, setLandlinePhone] = useState(currentProfessional?.landlinePhone || '');
  const [website, setWebsite] = useState(currentProfessional?.website || '');
  const [workingZones, setWorkingZones] = useState<string[]>(
    currentProfessional?.workingZones || []
  );
  const [categories, setCategories] = useState<string[]>(
    currentProfessional?.categories || []
  );

  // Paso 2
  const [businessName, setBusinessName] = useState(
    currentProfessional?.businessName || ''
  );
  const [ownerLabel, setOwnerLabel] = useState(
    currentProfessional?.ownerLabel || ''
  );
  const [bio, setBio] = useState(currentProfessional?.bio || '');
  const [profileImage, setProfileImage] = useState<string | undefined>(
    currentProfessional?.profileImage
  );
  const [gallery, setGallery] = useState<string[]>((currentProfessional?.gallery || []).slice(0, 2));

  // Paso 3
  const [address, setAddress] = useState(currentProfessional?.address || '');
  const [schedules, setSchedules] = useState(currentProfessional?.schedules || []);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(
    currentProfessional?.paymentMethods || ['Efectivo', 'Transferencia bancaria']
  );
  const [budgetPolicy, setBudgetPolicy] = useState(
    currentProfessional?.budgetPolicy || 'Presupuesto sin cargo'
  );
  const [issuesInvoice, setIssuesInvoice] = useState(
    currentProfessional?.issuesInvoice || false
  );
  const [service24h, setService24h] = useState(currentProfessional?.service24h || false);
  const [instagram, setInstagram] = useState(currentProfessional?.instagram || '');
  const [facebook, setFacebook] = useState(currentProfessional?.facebook || '');
  const [reviewKeyword, setReviewKeyword] = useState(currentProfessional?.reviewKeyword || '');

  if (!currentProfessional) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <p className="text-slate-600 dark:text-slate-400 mb-4">Iniciá sesión para configurar tu perfil.</p>
        <button
          type="button"
          onClick={() => navigate({ page: 'auth', mode: 'register' })}
          className="px-6 py-3 rounded-lg bg-[#2042a3] text-white font-semibold"
        >
          Ir al registro
        </button>
      </div>
    );
  }

  const persistDraft = (markComplete = false) => {
    updateProfessional(currentProfessional.id, {
      whatsapp: whatsapp.trim(),
      whatsapp2: whatsapp2.trim().slice(0, 40),
      landlinePhone: landlinePhone.trim().slice(0, 40),
      website: website.trim().slice(0, 300),
      workingZones,
      baseCity: workingZones[0] || currentProfessional.baseCity,
      categories,
      businessName: businessName.trim() || `${currentProfessional.firstName} ${currentProfessional.lastName}`,
      ownerLabel: ownerLabel.trim().slice(0, 100),
      bio: bio.slice(0, 1500),
      profileImage,
      gallery,
      address: address.trim(),
      schedules,
      paymentMethods,
      budgetPolicy,
      issuesInvoice,
      service24h,
      instagram: instagram.trim(),
      facebook: facebook.trim(),
      reviewKeyword: reviewKeyword.trim(),
      ...(markComplete ? { onboardingCompleted: true } : {}),
    });
  };

  const handleNextStep1 = () => {
    if (!whatsapp.trim()) {
      showToast('Ingresá tu número de WhatsApp para continuar.', 'error');
      return;
    }
    if (website.trim() && !formatExternalUrl(website)) {
      showToast(
        'Ingresá un enlace válido para tu página web o portfolio (ej: https://linktr.ee/tuusuario).',
        'error'
      );
      return;
    }
    if (workingZones.length === 0) {
      showToast('Seleccioná al menos una zona donde trabajás.', 'error');
      return;
    }
    if (categories.length === 0) {
      showToast('Elegí al menos un oficio o servicio.', 'error');
      return;
    }
    persistDraft(false);
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNextStep2 = () => {
    persistDraft(false);
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const trimmedKeyword = reviewKeyword.trim();
  const isKeywordInvalid = trimmedKeyword.length > 0 && !isValidReviewKeyword(trimmedKeyword);

  const handleFinish = (skipNote = false) => {
    if (!skipNote && isKeywordInvalid) {
      showToast(
        'La palabra clave para reseñas solo admite letras y números (sin símbolos ni espacios).',
        'error'
      );
      return;
    }
    if (skipNote && isKeywordInvalid) {
      updateProfessional(currentProfessional.id, {
        whatsapp: whatsapp.trim(),
        whatsapp2: whatsapp2.trim().slice(0, 40),
        landlinePhone: landlinePhone.trim().slice(0, 40),
        website: website.trim().slice(0, 300),
        workingZones,
        baseCity: workingZones[0] || currentProfessional.baseCity,
        categories,
        businessName: businessName.trim() || `${currentProfessional.firstName} ${currentProfessional.lastName}`,
        ownerLabel: ownerLabel.trim().slice(0, 100),
        bio: bio.slice(0, 1500),
        profileImage,
        gallery,
        address: address.trim(),
        schedules,
        paymentMethods,
        budgetPolicy,
        issuesInvoice,
        service24h,
        instagram: instagram.trim(),
        facebook: facebook.trim(),
        onboardingCompleted: true,
      });
    } else {
      persistDraft(true);
    }
    showToast(
      skipNote
        ? 'Perfil guardado. Podés completar el resto cuando quieras desde tu Dashboard.'
        : '¡Perfil completado! Ya sos visible en COCO-OFICIOS.'
    );
    navigate({ page: 'dashboard' });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 animate-fade-in">
      {/* Cabecera fija en los 3 pasos */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#2042a3] dark:text-blue-400 tracking-tight">
              ¡Hola, {currentProfessional.firstName}! Terminemos de configurar tu perfil
              para que consigas clientes.
            </h1>
          </div>
          <span className="shrink-0 text-sm font-extrabold text-[#2042a3] dark:text-blue-400 tabular-nums whitespace-nowrap">
            Paso {step} de 3
          </span>
        </div>

        {/* Barra de progreso */}
        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={`h-2 rounded-full transition-colors ${
                n <= step ? 'bg-[#2042a3]' : 'bg-slate-200 dark:bg-slate-700'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Formulario del paso actual */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8">
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Contacto, zonas y oficios
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Con estos datos vas a empezar a aparecer en las búsquedas de tu zona.
                </p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                      WhatsApp principal *
                    </label>
                    <input
                      type="tel"
                      maxLength={40}
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="Ej: 3549123456"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm tabular-nums focus:border-[#2042a3] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                      Segundo WhatsApp <span className="font-normal text-slate-500 dark:text-slate-400">(opcional)</span>
                    </label>
                    <input
                      type="tel"
                      maxLength={40}
                      value={whatsapp2}
                      onChange={(e) => setWhatsapp2(e.target.value)}
                      placeholder="Ej: 3549445566"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm tabular-nums focus:border-[#2042a3] focus:outline-none"
                    />
                  </div>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 -mt-2">
                  Sin 0 ni 15. A estos números te van a escribir los clientes interesados por WhatsApp.
                </p>

                <div>
                  <label className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                    Teléfono fijo <span className="font-normal text-slate-500 dark:text-slate-400">(opcional)</span>
                  </label>
                  <input
                    type="tel"
                    maxLength={40}
                    value={landlinePhone}
                    onChange={(e) => setLandlinePhone(e.target.value)}
                    placeholder="Ej: (03549) 42-1234"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm tabular-nums focus:border-[#2042a3] focus:outline-none"
                  />
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Se mostrará únicamente como número informativo, sin enlace.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  Página web, Linktree o portfolio <span className="font-normal text-slate-500 dark:text-slate-400">(opcional)</span>
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="Ej: https://linktr.ee/tuusuario o https://tupagina.com"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                />
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Podés sumar un enlace para mostrar tu portfolio de trabajos o catálogo.
                </p>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  Zonas de trabajo *
                </label>
                <ZonesMultiSelect selected={workingZones} onChange={setWorkingZones} />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  Oficios o servicios que ofrecés *
                </label>
                <CategoriesCheckboxSelector
                  selected={categories}
                  onChange={setCategories}
                />
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <button
                  type="button"
                  onClick={handleNextStep1}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#2042a3] text-white font-bold text-sm hover:bg-[#17317c] transition-colors"
                >
                  <span>Siguiente paso</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Presentación y fotos de trabajos
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Mostrar quién sos y fotos reales genera mucha más confianza en los clientes.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                    Nombre del negocio, oficio o título profesional
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Ej: Taller San Martín · Panadería La Esquina"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                    De: <span className="font-normal text-slate-500 dark:text-slate-400">(opcional)</span>
                  </label>
                  <div className="flex items-center rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 focus-within:border-[#2042a3] overflow-hidden">
                    <span className="pl-3.5 pr-1.5 text-sm font-semibold text-slate-500 dark:text-slate-400 select-none">
                      de
                    </span>
                    <input
                      type="text"
                      maxLength={100}
                      value={ownerLabel}
                      onChange={(e) => setOwnerLabel(e.target.value)}
                      placeholder="Ej: Carlos Ramírez · Lucía Fernández"
                      className="w-full pr-3.5 py-2.5 bg-transparent text-slate-900 dark:text-white text-sm focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    Descripción / Biografía
                  </label>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                    {bio.length} / 1500
                  </span>
                </div>
                <textarea
                  rows={5}
                  maxLength={1500}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Contá tu experiencia, qué trabajos realizás, si trabajás con materiales incluidos o solo mano de obra..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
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

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-sm hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Volver</span>
                </button>
                <button
                  type="button"
                  onClick={handleNextStep2}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#2042a3] text-white font-bold text-sm hover:bg-[#17317c] transition-colors"
                >
                  <span>Siguiente</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Horarios, pagos y detalles finales
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Podés completar estos datos ahora o ajustarlos más adelante desde tu panel.
                </p>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  Dirección / Taller (opcional)
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ej: San Martín 450, Cruz del Eje"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                />
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Dejalo en blanco si únicamente hacés trabajos a domicilio.
                </p>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-2">
                  Días y horarios de atención
                </label>
                <ScheduleBuilder schedules={schedules} onChange={setSchedules} />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-2">
                  Medios de pago aceptados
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
                  description="Activá esta opción si entregás factura oficial (Monotributo o Responsable Inscripto)."
                />
                <ToggleSwitch
                  checked={service24h}
                  onChange={setService24h}
                  label="Servicio de 24hs"
                  description="Activá si atendés urgencias o emergencias fuera del horario habitual."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                    Instagram (opcional)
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
                    Facebook (opcional)
                  </label>
                  <input
                    type="text"
                    value={facebook}
                    onChange={(e) => setFacebook(e.target.value)}
                    placeholder="Nombre de tu página"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-xl bg-[#eef2fc]/70 dark:bg-slate-800/70 border border-[#2042a3]/20 dark:border-blue-500/30 p-4 space-y-2.5">
                <label
                  htmlFor="onboarding-review-keyword"
                  className="flex items-center gap-2 text-sm font-bold text-[#2042a3] dark:text-blue-300"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>Palabra clave para habilitar reseñas (opcional)</span>
                </label>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Definí una palabra clave con letras y números (sin símbolos) para dársela solo
                  a clientes reales cuando termines un trabajo. Funciona igual en mayúsculas o
                  minúsculas y podés cambiarla luego en tu panel.
                </p>
                <input
                  id="onboarding-review-keyword"
                  type="text"
                  value={reviewKeyword}
                  onChange={(e) => setReviewKeyword(e.target.value)}
                  placeholder="Ej: OBRA2026"
                  autoComplete="off"
                  spellCheck={false}
                  className={`w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-900 border text-slate-900 dark:text-white text-sm font-semibold focus:outline-none ${
                    isKeywordInvalid
                      ? 'border-red-500 focus:border-red-500'
                      : 'border-slate-300 dark:border-slate-600 focus:border-[#2042a3]'
                  }`}
                />
                {isKeywordInvalid && (
                  <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                    Solo se permiten letras y números (sin símbolos ni espacios).
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-sm hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Volver</span>
                </button>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleFinish(true)}
                    className="px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    Omitir y finalizar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFinish(false)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#2042a3] text-white font-bold text-sm hover:bg-[#17317c] transition-colors"
                  >
                    <Check className="w-4 h-4" />
                    <span>Guardar todo</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bloque de ayuda fijo lateral en los 3 pasos */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-[#eef2fc] dark:bg-slate-800/80 border border-[#2042a3]/20 dark:border-blue-500/30 rounded-2xl p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#2042a3] text-white flex items-center justify-center">
              <MessageCircle className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-[#2042a3] dark:text-blue-300">
              ¿Necesitás ayuda con tu perfil?
            </h3>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              Sabemos que completar todo puede llevar un ratito. Si te trabás, escribinos y
              lo armamos juntos.
            </p>
            <a
              href={buildWhatsappUrl(
                subscriptionConfig.adminWhatsapp,
                `Hola! Soy ${currentProfessional.firstName} y necesito ayuda para completar mi perfil en COCO-OFICIOS (Paso ${step} de 3).`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#2042a3] dark:text-blue-400 hover:underline pt-1"
            >
              <span>Hablar por WhatsApp →</span>
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
