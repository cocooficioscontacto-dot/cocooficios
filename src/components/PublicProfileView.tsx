import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  MapPin,
  Star,
  MessageCircle,
  Clock,
  CreditCard,
  FileText,
  Zap,
  Instagram,
  Facebook,
  ShieldCheck,
  X,
  Building2,
  KeyRound,
  Lock,
  CheckCircle2,
  Globe,
  ExternalLink,
  Phone,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  buildWhatsappUrl,
  formatDateES,
  formatDaysShort,
  formatExternalUrl,
  formatWebsiteDisplay,
  formatWhatsappDisplay,
  getProRatingStats,
  getInitials,
  isPremiumVerified,
  isValidReviewKeyword,
  reviewKeywordMatches,
} from '../utils/format';
import { hashReviewKeyword } from '../utils/hash';
import {
  VerifiedSealIcon,
  VerifiedPremiumBadge,
  StandardProfileBadge,
} from './VerificationBadge';

export function PublicProfileView({ professionalId }: { professionalId: string }) {
  const {
    professionals,
    navigate,
    addReview,
    loadProfessionalReviews,
    loadProfessionalGallery,
    cities,
    currentProfessional,
  } = useApp();
  const pro = professionals.find((p) => p.id === professionalId);

  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const [authorName, setAuthorName] = useState('');
  const [zone, setZone] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [keywordInput, setKeywordInput] = useState('');
  const [keywordError, setKeywordError] = useState('');
  const [isReviewUnlocked, setIsReviewUnlocked] = useState(false);

  useEffect(() => {
    setKeywordInput('');
    setKeywordError('');
    setIsReviewUnlocked(false);
    if (pro && !pro.reviewsLoaded) {
      void loadProfessionalReviews(pro.id);
    }
    if (pro && !pro.galleryLoaded) {
      void loadProfessionalGallery(pro.id);
    }
  }, [
    pro?.id,
    pro?.reviewKeyword,
    pro?.reviewKeywordHash,
    pro?.reviewsLoaded,
    pro?.galleryLoaded,
    loadProfessionalReviews,
    loadProfessionalGallery,
  ]);

  if (!pro) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">
          No encontramos este perfil
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mb-6">
          Es posible que el profesional haya dado de baja su cuenta.
        </p>
        <button
          type="button"
          onClick={() => navigate({ page: 'home' })}
          className="px-6 py-3 bg-[#2042a3] text-white font-semibold rounded-lg hover:bg-[#17317c]"
        >
          Volver al inicio
        </button>
      </div>
    );
  }

  const ratingStats = getProRatingStats(pro);
  const avg = ratingStats.avg;
  const isOwner = currentProfessional?.id === pro.id;
  const rawWhatsapp = pro.whatsapp || pro.phone;
  const displayWhatsapp = formatWhatsappDisplay(rawWhatsapp);
  const rawWhatsapp2 = (pro.whatsapp2 || '').trim();
  const displayWhatsapp2 = formatWhatsappDisplay(rawWhatsapp2);
  const displayLandline = (pro.landlinePhone || '').trim();
  const safeWebsiteUrl = formatExternalUrl(pro.website);
  const displayWebsite = formatWebsiteDisplay(pro.website);
  const displayOwner = (pro.ownerLabel || '').trim();

  const configuredKeyword = (pro.reviewKeyword || '').trim();
  const configuredHash = (pro.reviewKeywordHash || '').trim();
  const hasConfiguredKeyword = Boolean(
    pro.reviewKeywordEnabled || configuredKeyword.length > 0 || configuredHash.length > 0
  );

  const checkKeyword = async (entered: string): Promise<boolean> => {
    if (configuredKeyword) {
      return reviewKeywordMatches(configuredKeyword, entered);
    }
    if (configuredHash) {
      const candidateHash = await hashReviewKeyword(entered);
      return candidateHash === configuredHash;
    }
    return false;
  };

  const handleUnlockReviews = async (e: React.FormEvent) => {
    e.preventDefault();
    const entered = keywordInput.trim();
    if (!entered) {
      setKeywordError('Ingresá la palabra clave que te dio el profesional.');
      return;
    }
    if (!isValidReviewKeyword(entered)) {
      setKeywordError('La palabra clave solo admite letras y números (sin símbolos ni espacios).');
      return;
    }
    const ok = await checkKeyword(entered);
    if (!ok) {
      setKeywordError(
        `Esa palabra clave no coincide. Revisala o pedísela nuevamente a ${pro.firstName}.`
      );
      return;
    }
    setKeywordError('');
    setIsReviewUnlocked(true);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = isReviewUnlocked && (await checkKeyword(keywordInput));
    if (!hasConfiguredKeyword || !ok) {
      setIsReviewUnlocked(false);
      setKeywordError('Validá nuevamente la palabra clave antes de publicar.');
      return;
    }
    if (!authorName.trim() || !comment.trim()) return;
    await addReview(pro.id, {
      authorName: authorName.trim(),
      rating,
      comment: comment.trim(),
      zone: zone || pro.workingZones[0] || pro.baseCity,
    });
    setAuthorName('');
    setComment('');
    setRating(5);
    setKeywordInput('');
    setKeywordError('');
    setIsReviewUnlocked(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <button
          type="button"
          onClick={() =>
            isOwner ? navigate({ page: 'dashboard' }) : navigate({ page: 'home' })
          }
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2042a3] dark:hover:text-blue-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isOwner ? 'Volver a mi panel' : 'Volver a la búsqueda'}</span>
        </button>
        {!pro.visible && (
          <p className="text-xs font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-3 py-1.5 rounded-lg">
            Vista previa privada: este perfil está actualmente oculto en búsquedas públicas.
          </p>
        )}
      </div>

      {/* Cabecera del perfil */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 mb-8">
        <div className="flex flex-col md:flex-row gap-6 md:items-center">
          {pro.profileImage ? (
            <img
              src={pro.profileImage}
              alt={pro.businessName}
              referrerPolicy="no-referrer"
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
          ) : (
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-[#eef2fc] dark:bg-slate-800 text-[#2042a3] dark:text-blue-400 font-extrabold text-3xl flex items-center justify-center shrink-0">
              {getInitials(pro.firstName, pro.lastName)}
            </div>
          )}

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-[#2042a3] dark:text-blue-400 mb-1.5">
              <span>{pro.categories.join(' · ') || 'Oficios generales'}</span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                ·
              </span>
              {isPremiumVerified(pro) ? (
                <VerifiedPremiumBadge size="md" />
              ) : (
                <StandardProfileBadge size="md" />
              )}
              {pro.tags
                .filter((tag) => tag !== 'Verificado' && tag !== 'Promo Mes Gratis')
                .map((tag) => (
                  <span key={tag} className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                      ·
                    </span>
                    <span className="text-[#2042a3] dark:text-blue-400">{tag}</span>
                  </span>
                ))}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {pro.businessName || `${pro.firstName} ${pro.lastName}`}
              </h1>
              {isPremiumVerified(pro) && (
                <VerifiedSealIcon className="w-6 h-6 sm:w-7 sm:h-7" />
              )}
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {displayOwner ? `de ${displayOwner}` : `${pro.firstName} ${pro.lastName}`}
              {pro.baseCity && ` · Base en ${pro.baseCity}`}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-700 dark:text-slate-300">
              <div className="inline-flex items-center gap-1.5 tabular-nums">
                <Star
                  className={`w-4 h-4 ${
                    pro.reviews.length ? 'text-amber-500 fill-amber-500' : 'text-slate-300 dark:text-slate-600'
                  }`}
                />
                {pro.reviews.length ? (
                  <>
                    <strong className="text-slate-900 dark:text-white">{avg.toFixed(1)}</strong>
                    <span className="text-slate-500 dark:text-slate-400">
                      ({pro.reviews.length}{' '}
                      {pro.reviews.length === 1 ? 'calificación' : 'calificaciones'})
                    </span>
                  </>
                ) : (
                  <span className="text-slate-500 dark:text-slate-400">Sin calificaciones todavía</span>
                )}
              </div>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#2042a3] dark:text-blue-400" />
                <span>
                  Zonas: <strong>{pro.workingZones.join(', ') || 'A consultar'}</strong>
                </span>
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2 md:items-end shrink-0">
            <a
              href={buildWhatsappUrl(
                rawWhatsapp,
                `Hola ${pro.firstName}! Te vi en COCO-OFICIOS y quería hacerte una consulta sobre ${
                  pro.categories[0] || 'tus servicios'
                }.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#2042a3] text-white font-bold text-sm hover:bg-[#17317c] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4.5 h-4.5" />
              <span>Escribir por WhatsApp</span>
            </a>
            {displayWhatsapp && (
              <p className="text-sm font-bold text-slate-900 dark:text-white tabular-nums text-center md:text-right">
                WhatsApp: {displayWhatsapp}
              </p>
            )}
            <p className="text-xs text-slate-500 dark:text-slate-400 text-center md:text-right">
              Contacto directo · Sin comisiones
            </p>
          </div>
        </div>
      </div>

      {/* Cuerpo principal: 2 columnas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Columna izquierda */}
        <div className="lg:col-span-8 space-y-8">
          {/* Sobre mí */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8">
            <h2 className="text-lg font-bold text-[#2042a3] dark:text-blue-400 mb-3">Sobre mí / El servicio</h2>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {pro.bio ||
                'Este profesional todavía no agregó una descripción detallada. Escribile directamente por WhatsApp para consultar por trabajos y presupuestos.'}
            </p>
          </section>

          {/* Galería */}
          {(!pro.galleryLoaded && pro.gallery.length === 0) ? (
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8">
              <p className="text-sm text-slate-500 dark:text-slate-400">Cargando galería de trabajos…</p>
            </section>
          ) : pro.gallery.length > 0 && (
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8">
              <h2 className="text-lg font-bold text-[#2042a3] dark:text-blue-400 mb-4">
                Galería de trabajos ({pro.gallery.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {pro.gallery.map((img, idx) => (
                  <button
                    key={`${pro.id}-g-${idx}`}
                    type="button"
                    onClick={() => setLightboxImg(img)}
                    className="aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:border-[#2042a3] transition-colors"
                  >
                    <img
                      src={img}
                      alt={`Trabajo realizado ${idx + 1} por ${pro.firstName}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Calificaciones y comentarios */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-bold text-[#2042a3] dark:text-blue-400">
                  Calificaciones y comentarios
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  ¿Trabajaste con {pro.firstName}? Contale a otros vecinos cómo te fue.
                </p>
              </div>
              {pro.reviews.length > 0 && (
                <div className="flex items-center gap-2 tabular-nums">
                  <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                    {avg.toFixed(1)}
                  </span>
                  <div className="text-xs text-slate-500 dark:text-slate-400 leading-tight">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= Math.round(avg)
                              ? 'text-amber-500 fill-amber-500'
                              : 'text-slate-200 dark:text-slate-700 fill-slate-200 dark:fill-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                    <span>{pro.reviews.length} reseñas</span>
                  </div>
                </div>
              )}
            </div>

            {/* Área protegida por palabra clave para calificar */}
            {!hasConfiguredKeyword ? (
              <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-5 mb-8 flex items-start gap-3">
                <Lock className="w-5 h-5 text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Calificaciones temporalmente deshabilitadas
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    Para proteger la reputación de los profesionales frente a reseñas falsas,{' '}
                    {pro.firstName} debe configurar una palabra clave en su perfil antes de
                    recibir nuevas calificaciones.
                  </p>
                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'dashboard' })}
                      className="inline-flex text-xs font-bold text-[#2042a3] dark:text-blue-400 hover:underline pt-1"
                    >
                      Configurar mi palabra clave en mi panel →
                    </button>
                  )}
                </div>
              </div>
            ) : !isReviewUnlocked ? (
              <form
                onSubmit={handleUnlockReviews}
                className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-5 mb-8 space-y-3.5"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#eef2fc] dark:bg-slate-700 text-[#2042a3] dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                    <KeyRound className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Dejar una calificación
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                      Para evitar reseñas falsas, ingresá la palabra clave que te entregó{' '}
                      {pro.firstName} al finalizar el trabajo. Funciona igual en mayúsculas o
                      minúsculas (solo letras y números, sin símbolos).
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={keywordInput}
                    onChange={(e) => {
                      const next = e.target.value;
                      setKeywordInput(next);
                      if (next.trim() && !isValidReviewKeyword(next)) {
                        setKeywordError(
                          'Solo se permiten letras y números (sin símbolos ni espacios).'
                        );
                      } else {
                        setKeywordError('');
                      }
                    }}
                    placeholder="Palabra clave del profesional"
                    autoComplete="off"
                    spellCheck={false}
                    className={`flex-1 px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-900 border text-slate-900 dark:text-white text-sm focus:outline-none ${
                      keywordError
                        ? 'border-red-500 focus:border-red-500'
                        : 'border-slate-300 dark:border-slate-700 focus:border-[#2042a3]'
                    }`}
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#2042a3] rounded-lg hover:bg-[#17317c] transition-colors whitespace-nowrap"
                  >
                    Validar y calificar
                  </button>
                </div>

                {keywordError && (
                  <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                    {keywordError}
                  </p>
                )}
              </form>
            ) : (
              <form
                onSubmit={handleReviewSubmit}
                className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-5 mb-8 space-y-4 animate-fade-in"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Dejar una calificación
                  </h3>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Palabra clave verificada</span>
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 rounded hover:scale-110 transition-transform"
                      aria-label={`${star} estrellas`}
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= rating
                            ? 'text-amber-500 fill-amber-500'
                            : 'text-slate-300 dark:text-slate-600'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
                    {rating} de 5
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <input
                    required
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Tu nombre *"
                    className="px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                  />
                  <select
                    value={zone}
                    onChange={(e) => setZone(e.target.value)}
                    className="px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                  >
                    <option value="">Ciudad (opcional)</option>
                    {cities.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  required
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Contanos brevemente cómo fue la puntualidad, prolijidad y trato..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                />
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#2042a3] rounded-lg hover:bg-[#17317c] transition-colors"
                  >
                    Publicar reseña
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsReviewUnlocked(false);
                      setKeywordInput('');
                      setKeywordError('');
                    }}
                    className="px-4 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}

            {/* Lista de reseñas */}
            {pro.reviews.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-6">
                Todavía no hay comentarios. ¡Sé la primera persona en calificar!
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {pro.reviews.map((rev) => (
                  <div key={rev.id} className="py-5 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{rev.authorName}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {formatDateES(rev.date)}
                          {rev.zone ? ` · ${rev.zone}` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= rev.rating
                                ? 'text-amber-500 fill-amber-500'
                                : 'text-slate-200 dark:text-slate-700 fill-slate-200 dark:fill-slate-700'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Columna derecha: Información útil */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
            <h2 className="text-base font-bold text-[#2042a3] dark:text-blue-400">Datos y condiciones</h2>

            {displayWhatsapp && (
              <div className="flex items-start gap-3">
                <MessageCircle className="w-4.5 h-4.5 text-[#2042a3] dark:text-blue-400 shrink-0 mt-0.5" />
                <div className="text-sm text-slate-700 dark:text-slate-300">
                  <p className="font-semibold text-slate-900 dark:text-white">WhatsApp de contacto</p>
                  <a
                    href={buildWhatsappUrl(
                      rawWhatsapp,
                      `Hola ${pro.firstName}! Te vi en COCO-OFICIOS y quería hacerte una consulta sobre ${
                        pro.categories[0] || 'tus servicios'
                      }.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-bold text-[#2042a3] dark:text-blue-400 hover:underline tabular-nums"
                  >
                    {displayWhatsapp}
                  </a>
                </div>
              </div>
            )}

            {displayWhatsapp2 && (
              <div className="flex items-start gap-3">
                <MessageCircle className="w-4.5 h-4.5 text-[#2042a3] dark:text-blue-400 shrink-0 mt-0.5" />
                <div className="text-sm text-slate-700 dark:text-slate-300">
                  <p className="font-semibold text-slate-900 dark:text-white">WhatsApp alternativo</p>
                  <a
                    href={buildWhatsappUrl(
                      rawWhatsapp2,
                      `Hola ${pro.firstName}! Te vi en COCO-OFICIOS y quería hacerte una consulta sobre ${
                        pro.categories[0] || 'tus servicios'
                      }.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-bold text-[#2042a3] dark:text-blue-400 hover:underline tabular-nums"
                  >
                    {displayWhatsapp2}
                  </a>
                </div>
              </div>
            )}

            {displayLandline && (
              <div className="flex items-start gap-3">
                <Phone className="w-4.5 h-4.5 text-[#2042a3] dark:text-blue-400 shrink-0 mt-0.5" />
                <div className="text-sm text-slate-700 dark:text-slate-300">
                  <p className="font-semibold text-slate-900 dark:text-white">Teléfono fijo</p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                    {displayLandline}
                  </p>
                </div>
              </div>
            )}

            {safeWebsiteUrl && (
              <div className="flex items-start gap-3">
                <Globe className="w-4.5 h-4.5 text-[#2042a3] dark:text-blue-400 shrink-0 mt-0.5" />
                <div className="text-sm text-slate-700 dark:text-slate-300 min-w-0">
                  <p className="font-semibold text-slate-900 dark:text-white">Web / Portfolio</p>
                  <a
                    href={safeWebsiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2042a3] dark:text-blue-400 hover:underline break-all"
                  >
                    <span>{displayWebsite || 'Ver enlace'}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                </div>
              </div>
            )}

            {pro.schedules.length > 0 && (
              <div className="flex items-start gap-3">
                <Clock className="w-4.5 h-4.5 text-[#2042a3] dark:text-blue-400 shrink-0 mt-0.5" />
                <div className="text-sm text-slate-700 dark:text-slate-300 space-y-1">
                  <p className="font-semibold text-slate-900 dark:text-white">Horarios de atención</p>
                  {pro.schedules.map((sch) => (
                    <p key={sch.id} className="tabular-nums text-xs sm:text-sm">
                      {formatDaysShort(sch.days)}: {sch.from} a {sch.to} hs
                    </p>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-start gap-3">
              <Building2 className="w-4.5 h-4.5 text-[#2042a3] dark:text-blue-400 shrink-0 mt-0.5" />
              <div className="text-sm text-slate-700 dark:text-slate-300">
                <p className="font-semibold text-slate-900 dark:text-white">Modalidad / Taller</p>
                <p className="text-xs sm:text-sm">
                  {pro.address ? pro.address : 'Servicio únicamente a domicilio'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CreditCard className="w-4.5 h-4.5 text-[#2042a3] dark:text-blue-400 shrink-0 mt-0.5" />
              <div className="text-sm text-slate-700 dark:text-slate-300">
                <p className="font-semibold text-slate-900 dark:text-white">Medios de pago</p>
                <ul className="mt-1 space-y-0.5 text-xs sm:text-sm">
                  {pro.paymentMethods.length > 0 ? (
                    pro.paymentMethods.map((m) => <li key={m}>{m}</li>)
                  ) : (
                    <li>A convenir</li>
                  )}
                </ul>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <FileText className="w-4.5 h-4.5 text-[#2042a3] dark:text-blue-400 shrink-0 mt-0.5" />
              <div className="text-sm text-slate-700 dark:text-slate-300">
                <p className="font-semibold text-slate-900 dark:text-white">Presupuesto y factura</p>
                <p className="text-xs sm:text-sm">{pro.budgetPolicy}</p>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  {pro.issuesInvoice
                    ? 'Emite factura (comprobante oficial).'
                    : 'No emite factura oficial.'}
                </p>
              </div>
            </div>

            {pro.service24h && (
              <div className="flex items-start gap-3 pt-3 border-t border-slate-200 dark:border-slate-700">
                <Zap className="w-4.5 h-4.5 text-[#2042a3] dark:text-blue-400 shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-bold text-[#2042a3] dark:text-blue-400">Servicio de 24hs</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Atiende urgencias fuera del horario comercial.
                  </p>
                </div>
              </div>
            )}

            {(pro.instagram || pro.facebook) && (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-700 space-y-2.5">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Redes sociales</p>
                {pro.instagram && (
                  <a
                    href={`https://instagram.com/${pro.instagram.replace('@', '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-[#2042a3] dark:text-blue-400 hover:underline"
                  >
                    <Instagram className="w-4 h-4" />
                    <span>{pro.instagram}</span>
                  </a>
                )}
                {pro.facebook && (
                  <a
                    href={`https://facebook.com/search/top?q=${encodeURIComponent(pro.facebook)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-[#2042a3] dark:text-blue-400 hover:underline"
                  >
                    <Facebook className="w-4 h-4" />
                    <span>{pro.facebook}</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Lightbox de galería */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4"
          onClick={() => setLightboxImg(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImg(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/15 text-white hover:bg-white/25"
            aria-label="Cerrar imagen"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={lightboxImg}
            alt="Vista ampliada"
            className="max-w-full max-h-[85vh] rounded-xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
