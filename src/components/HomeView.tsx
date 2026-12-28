import { useState, useRef, useEffect, useMemo } from 'react';
import {
  Search,
  MapPin,
  Star,
  ArrowRight,
  ChevronDown,
  Check,
  Store,
  X,
  MessageCircle,
  Clock,
  ShieldCheck,
  Users,
  FileCheck2,
  Send,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HERO_IMAGE_URL } from '../data/seedData';
import {
  getAverageRating,
  getCategoryIcon,
  getInitials,
  buildWhatsappUrl,
  isPremiumVerified,
} from '../utils/format';
import {
  VerifiedSealIcon,
  VerifiedPremiumBadge,
  StandardProfileBadge,
} from './VerificationBadge';

interface ComboboxProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  icon: 'search' | 'pin';
}

function SearchCombobox({
  label,
  placeholder,
  value,
  onChange,
  options,
  icon,
}: ComboboxProps) {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState(value);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredOptions = useMemo(() => {
    const q = inputValue.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.toLowerCase().includes(q));
  }, [inputValue, options]);

  return (
    <div className="relative flex-1 min-w-0" ref={wrapperRef}>
      <label className="sr-only">{label}</label>
      <div className="relative flex items-center">
        <span className="absolute left-3.5 text-[#2042a3] dark:text-blue-400 pointer-events-none">
          {icon === 'search' ? (
            <Search className="w-4.5 h-4.5" />
          ) : (
            <MapPin className="w-4.5 h-4.5" />
          )}
        </span>
        <input
          type="text"
          value={inputValue}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setInputValue(e.target.value);
            onChange(e.target.value);
            setOpen(true);
          }}
          placeholder={placeholder}
          className="w-full h-12 pl-10 pr-14 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:border-[#2042a3] dark:focus:border-blue-500 focus:outline-none transition-colors"
        />
        <div className="absolute right-2 flex items-center gap-0.5">
          {inputValue && (
            <button
              type="button"
              onClick={() => {
                setInputValue('');
                onChange('');
              }}
              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded"
              aria-label={`Limpiar ${label}`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="p-1 text-slate-400 hover:text-[#2042a3] dark:hover:text-blue-400 rounded"
            aria-label={`Desplegar ${label}`}
          >
            <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {open && (
        <div className="absolute left-0 right-0 mt-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-30 max-h-60 overflow-y-auto py-1.5">
          <button
            type="button"
            onClick={() => {
              setInputValue('');
              onChange('');
              setOpen(false);
            }}
            className="w-full px-3.5 py-2 text-left text-sm text-slate-600 dark:text-slate-300 hover:bg-[#eef2fc] dark:hover:bg-slate-700 hover:text-[#2042a3] dark:hover:text-blue-300 font-medium transition-colors"
          >
            {icon === 'search' ? 'Todas las categorías' : 'Todas las ciudades'}
          </button>
          {filteredOptions.length === 0 ? (
            <div className="px-3.5 py-2.5 text-sm text-slate-500 dark:text-slate-400">
              No encontramos coincidencias.
            </div>
          ) : (
            filteredOptions.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setInputValue(opt);
                  onChange(opt);
                  setOpen(false);
                }}
                className={`w-full px-3.5 py-2 text-left text-sm flex items-center justify-between transition-colors ${
                  value.toLowerCase() === opt.toLowerCase()
                    ? 'bg-[#eef2fc] dark:bg-blue-950/60 text-[#2042a3] dark:text-blue-300 font-semibold'
                    : 'text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                <span>{opt}</span>
                {value.toLowerCase() === opt.toLowerCase() && (
                  <Check className="w-4 h-4 text-[#2042a3] dark:text-blue-400" />
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export function HomeView() {
  const {
    categories,
    cities,
    professionals,
    partnerBusinesses,
    searchCategory,
    setSearchCategory,
    searchCity,
    setSearchCity,
    shouldScrollToResults,
    clearScrollFlag,
    navigate,
    addServiceRequest,
    subscriptionConfig,
  } = useApp();

  const [heroImgError, setHeroImgError] = useState(false);
  const [failedCatImages, setFailedCatImages] = useState<Record<string, boolean>>({});
  const [hasSearched, setHasSearched] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);

  // Estado del modal "Publicar un pedido en tu zona"
  const [reqClientName, setReqClientName] = useState('');
  const [reqClientPhone, setReqClientPhone] = useState('');
  const [reqCategory, setReqCategory] = useState('');
  const [reqCity, setReqCity] = useState('');
  const [reqDescription, setReqDescription] = useState('');

  const resultsRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (shouldScrollToResults) {
      setHasSearched(true);
      clearScrollFlag();
      window.setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }, [shouldScrollToResults, clearScrollFlag]);

  const categoryNames = useMemo(() => categories.map((c) => c.name), [categories]);
  const cityNames = useMemo(() => cities.map((c) => c.name), [cities]);

  // Solo los profesionales con visible === true aparecen en las búsquedas públicas
  const visibleProfessionals = useMemo(
    () => professionals.filter((p) => p.visible),
    [professionals]
  );

  const filteredProfessionals = useMemo(() => {
    const catQuery = searchCategory.trim().toLowerCase();
    const cityQuery = searchCity.trim().toLowerCase();

    return visibleProfessionals
      .filter((p) => {
        const matchesCat =
          !catQuery ||
          p.categories.some((c) => c.toLowerCase().includes(catQuery)) ||
          p.businessName.toLowerCase().includes(catQuery);

        // LÓGICA CLAVE: Un profesional coincide si la ciudad está en cualquiera de sus workingZones
        const matchesCity =
          !cityQuery ||
          p.workingZones.some((z) => z.toLowerCase().includes(cityQuery)) ||
          p.baseCity.toLowerCase().includes(cityQuery);

        return matchesCat && matchesCity;
      })
      .sort((a, b) => {
        const aPrem = isPremiumVerified(a) ? 1 : 0;
        const bPrem = isPremiumVerified(b) ? 1 : 0;
        if (aPrem !== bPrem) return bPrem - aPrem;

        const aActive = a.subscriptionStatus === 'Al día' || a.subscriptionStatus === 'Mes gratis activo' ? 1 : 0;
        const bActive = b.subscriptionStatus === 'Al día' || b.subscriptionStatus === 'Mes gratis activo' ? 1 : 0;
        if (aActive !== bActive) return bActive - aActive;

        const aAvg = getAverageRating(a.reviews);
        const bAvg = getAverageRating(b.reviews);
        if (aAvg !== bAvg) return bAvg - aAvg;

        return b.reviews.length - a.reviews.length;
      });
  }, [visibleProfessionals, searchCategory, searchCity]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearched(true);
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handlePickCategory = (catName: string) => {
    setSearchCategory(catName);
    setHasSearched(true);
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleResetSearch = () => {
    setSearchCategory('');
    setSearchCity('');
    setHasSearched(false);
  };

  const openRequestModal = () => {
    setReqCategory(searchCategory || (categories[0]?.name ?? ''));
    setReqCity(searchCity || (cities[1]?.name ?? cities[0]?.name ?? ''));
    setShowRequestModal(true);
  };

  const submitPublicRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqClientName.trim() || !reqClientPhone.trim() || !reqCategory || !reqCity) return;
    addServiceRequest({
      clientName: reqClientName.trim(),
      clientPhone: reqClientPhone.trim(),
      category: reqCategory,
      city: reqCity,
      description: reqDescription.trim() || `Necesito presupuesto de ${reqCategory} en ${reqCity}.`,
    });
    setReqClientName('');
    setReqClientPhone('');
    setReqDescription('');
    setShowRequestModal(false);
  };

  return (
    <div className="animate-fade-in">
      {/* 1. HERO + BUSCADOR DUAL */}
      <section className="bg-white dark:bg-[#0b1120] border-b border-slate-100 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-14 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Columna izquierda: Título y Buscador */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-sm font-bold text-[#2042a3] dark:text-blue-400 mb-3 tracking-wide">
                Somos el punto de encuentro de oficios y servicios de toda la región
              </p>
              <h1
                className="text-3xl sm:text-4xl lg:text-[46px] font-black text-[#2042a3] dark:text-blue-400 leading-[1.08] tracking-tight mb-5"
                style={{ textWrap: 'balance' }}
              >
                TODOS LOS SERVICIOS, CERCA TUYO
                <span className="block text-slate-900 dark:text-white mt-1">
                  CUANDO TE HAGAN FALTA
                </span>
              </h1>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl mb-8">
                Encontrá profesionales independientes de tu ciudad, revisá reseñas reales y
                contactalos directo por WhatsApp. Sin intermediarios ni comisiones para vos.
              </p>

              {/* Buscador Dual */}
              <form
                onSubmit={handleSearchSubmit}
                className="bg-white dark:bg-slate-900 p-2.5 sm:p-3 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-[0_8px_30px_rgba(32,66,163,0.08)] dark:shadow-none flex flex-col sm:flex-row gap-2.5"
              >
                <SearchCombobox
                  label="Categoría de oficio"
                  placeholder="¿Qué servicio necesitás?"
                  value={searchCategory}
                  onChange={setSearchCategory}
                  options={categoryNames}
                  icon="search"
                />
                <SearchCombobox
                  label="Ciudad o zona"
                  placeholder="¿En qué ciudad?"
                  value={searchCity}
                  onChange={setSearchCity}
                  options={cityNames}
                  icon="pin"
                />
                <button
                  type="submit"
                  className="h-12 px-7 rounded-lg bg-[#2042a3] text-white font-bold text-sm hover:bg-[#17317c] transition-colors whitespace-nowrap shrink-0"
                >
                  Buscar
                </button>
              </form>

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                <span>Búsquedas frecuentes:</span>
                {['Albañilería', 'Electricidad', 'Plomería'].map((quick) => (
                  <button
                    key={quick}
                    type="button"
                    onClick={() => handlePickCategory(quick)}
                    className="font-semibold text-[#2042a3] dark:text-blue-400 hover:underline"
                  >
                    {quick}
                  </button>
                ))}
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                  ·
                </span>
                <button
                  type="button"
                  onClick={openRequestModal}
                  className="font-semibold text-slate-800 dark:text-slate-200 hover:text-[#2042a3] dark:hover:text-blue-400 hover:underline inline-flex items-center gap-1"
                >
                  <span>¿Preferís publicar un pedido?</span>
                </button>
              </div>
            </div>

            {/* Columna derecha: Fotografía editorial */}
            <div className="lg:col-span-5 flex">
              <div className="relative w-full min-h-[260px] lg:min-h-[380px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
                {!heroImgError ? (
                  <img
                    src={HERO_IMAGE_URL}
                    alt="Profesional independiente realizando mediciones en una cocina moderna"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#eef2fc] to-slate-100 dark:from-slate-800 dark:to-slate-900 flex flex-col items-center justify-center p-8 text-center">
                    <ShieldCheck className="w-12 h-12 text-[#2042a3] dark:text-blue-400 mb-3" />
                    <p className="text-lg font-bold text-[#2042a3] dark:text-blue-400">COCO-OFICIOS</p>
                    <p className="text-sm text-slate-600 dark:text-slate-300">Profesionales reales cerca tuyo</p>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/75 via-slate-950/30 to-transparent flex items-end p-5">
                  <div className="text-white">
                    <p className="text-xs font-medium text-white/85">
                      Cruz del Eje · Villa de Soto · San Marcos Sierras · Dean Funes
                    </p>
                    <p className="text-sm font-bold">
                      Trato directo y sin comisiones para clientes
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* RESULTADOS DINÁMICOS DE PROFESIONALES */}
      <section
        ref={resultsRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 scroll-mt-20"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2042a3] dark:text-blue-400 tracking-tight">
              {hasSearched && (searchCategory || searchCity)
                ? 'Resultados de tu búsqueda'
                : 'Profesionales y servicios disponibles'}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
              {searchCategory && searchCity
                ? `Mostrando profesionales de ${searchCategory} que trabajan en ${searchCity}.`
                : searchCategory
                  ? `Mostrando profesionales de ${searchCategory}.`
                  : searchCity
                    ? `Mostrando profesionales que atienden en ${searchCity}.`
                    : `${visibleProfessionals.length} profesionales activos listos para ayudarte en su zona.`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {(searchCategory || searchCity) && (
              <button
                type="button"
                onClick={handleResetSearch}
                className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2042a3] dark:hover:text-blue-400 underline underline-offset-4 whitespace-nowrap"
              >
                Limpiar filtros
              </button>
            )}
            <button
              type="button"
              onClick={openRequestModal}
              className="px-4 py-2 text-sm font-semibold text-[#2042a3] dark:text-blue-300 bg-[#eef2fc] dark:bg-slate-800 rounded-lg hover:bg-[#dfe7f9] dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
            >
              Publicar pedido
            </button>
          </div>
        </div>

        {filteredProfessionals.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-6 py-12 text-center">
            <Search className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5">
              No encontramos profesionales con ese filtro por ahora
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto mb-6">
              Probá limpiando los filtros o publicá un pedido gratuito para que los
              profesionales disponibles en tu zona puedan contactarte.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleResetSearch}
                className="px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                Ver todos
              </button>
              <button
                type="button"
                onClick={openRequestModal}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#2042a3] rounded-lg hover:bg-[#17317c] transition-colors"
              >
                Publicar un pedido
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProfessionals.map((pro) => {
              const avg = getAverageRating(pro.reviews);
              const premium = isPremiumVerified(pro);
              const extraTag = pro.tags.find((t) => t !== 'Verificado');
              return (
                <article
                  key={pro.id}
                  onClick={() => navigate({ page: 'profile', professionalId: pro.id })}
                  className={`surface-card surface-card-hover rounded-2xl overflow-hidden flex flex-col cursor-pointer group ${
                    premium ? 'ring-1 ring-[#2042a3]/20 dark:ring-blue-400/25' : ''
                  }`}
                >
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-start gap-4 mb-4">
                      {pro.profileImage ? (
                        <img
                          src={pro.profileImage}
                          alt={`${pro.firstName} ${pro.lastName}`}
                          referrerPolicy="no-referrer"
                          className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-xl bg-[#eef2fc] dark:bg-slate-800 text-[#2042a3] dark:text-blue-400 font-extrabold text-lg flex items-center justify-center shrink-0">
                          {getInitials(pro.firstName, pro.lastName)}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start gap-1.5">
                          <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-[#2042a3] dark:group-hover:text-blue-400 transition-colors leading-snug line-clamp-2">
                            {pro.businessName || `${pro.firstName} ${pro.lastName}`}
                          </h3>
                          {premium && (
                            <VerifiedSealIcon className="w-4.5 h-4.5 mt-0.5 shrink-0" />
                          )}
                        </div>
                        <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mt-1 truncate">
                          {pro.categories.join(' · ') || 'Oficios generales'}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1.5 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                          {pro.reviews.length > 0 ? (
                            <span className="inline-flex items-center gap-1">
                              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                              <span className="font-bold text-slate-900 dark:text-white">
                                {avg.toFixed(1)}
                              </span>
                              <span>({pro.reviews.length})</span>
                            </span>
                          ) : (
                            <span className="text-slate-500 dark:text-slate-400">Sin reseñas aún</span>
                          )}
                          <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                            ·
                          </span>
                          {premium ? (
                            <VerifiedPremiumBadge />
                          ) : (
                            <StandardProfileBadge />
                          )}
                          {extraTag && (
                            <>
                              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                                ·
                              </span>
                              <span className="font-semibold text-[#2042a3] dark:text-blue-400">
                                {extraTag}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3 mb-5">
                      {pro.bio || 'Profesional independiente disponible para consultas y presupuestos en su zona.'}
                    </p>

                    <div className="mt-auto space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-[#2042a3] dark:text-blue-400 shrink-0 mt-0.5" />
                        <span>
                          Trabaja en:{' '}
                          <strong className="text-slate-800 dark:text-slate-200 font-semibold">
                            {pro.workingZones.join(', ') || pro.baseCity || 'A consultar'}
                          </strong>
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-500 dark:text-slate-400">
                        <span>{pro.budgetPolicy}</span>
                        {pro.issuesInvoice && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Emite factura</span>
                          </>
                        )}
                        {pro.service24h && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-[#2042a3] dark:text-blue-400">
                              Urgencias 24hs
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-3.5 bg-slate-50 dark:bg-slate-800/70 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-sm font-semibold text-[#2042a3] dark:text-blue-400">
                    <span>Ver perfil completo</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 2. GRILLA DE OFICIOS */}
      <section className="bg-slate-50 dark:bg-slate-900/50 border-y border-slate-200 dark:border-slate-800 py-16 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2042a3] dark:text-blue-400 tracking-tight">
              Explorá por oficio o servicio
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-400 mt-2">
              Elegí el rubro que necesitás y encontrá al instante profesionales activos en tu
              localidad.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {categories.map((cat) => {
              const Icon = getCategoryIcon(cat.iconName);
              const isSelected = searchCategory.toLowerCase() === cat.name.toLowerCase();
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handlePickCategory(cat.name)}
                  className={`group text-left rounded-2xl overflow-hidden border transition-all flex flex-col bg-white dark:bg-slate-900 ${
                    isSelected
                      ? 'border-[#2042a3] dark:border-blue-500 ring-2 ring-[#2042a3]/20 dark:ring-blue-500/30'
                      : 'border-slate-200 dark:border-slate-800 hover:border-[#2042a3] dark:hover:border-blue-500'
                  }`}
                >
                  {cat.imageUrl && !failedCatImages[cat.imageUrl] ? (
                    <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                      <img
                        src={cat.imageUrl}
                        alt={cat.name}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedCatImages((prev) => ({
                            ...prev,
                            [cat.imageUrl as string]: true,
                          }))
                        }
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                  ) : (
                    <div className="aspect-[4/3] w-full bg-[#eef2fc] dark:bg-slate-800 flex items-center justify-center group-hover:bg-[#2042a3] transition-colors">
                      <Icon className="w-10 h-10 text-[#2042a3] dark:text-blue-400 group-hover:text-white transition-colors" />
                    </div>
                  )}
                  <div className="p-4 flex-1 flex flex-col">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-[#2042a3] dark:group-hover:text-blue-400 transition-colors leading-snug">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. ¿CÓMO FUNCIONA? */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-xl mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2042a3] dark:text-blue-400 tracking-tight">
            ¿Cómo funciona?
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-400 mt-2">
            Resolver un arreglo en tu casa o negocio lleva menos de dos minutos.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              step: '01',
              title: 'Seleccionás el servicio que necesitas y tu ciudad',
              desc: 'Filtrá por oficio y localidad. Te mostramos solo perfiles activos en esa zona.',
            },
            {
              step: '02',
              title: 'Contactás directamente a la persona',
              desc: 'Escribile por WhatsApp o mirá sus fotos, horarios y reseñas reales antes de decidir.',
            },
            {
              step: '03',
              title: 'Acordás el trabajo y pago',
              desc: 'Sin comisiones ni cargos extra de la plataforma. Coordinás fecha y precio mano a mano.',
            },
            {
              step: '¡Listo!',
              title: 'Problema resuelto cerca tuyo',
              desc: 'Cuando termine el trabajo, podés dejar tu calificación para ayudar a otros vecinos.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col"
            >
              <span className="text-2xl font-extrabold text-[#2042a3] dark:text-blue-400 tabular-nums mb-4">
                {item.step}
              </span>
              <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug mb-2">
                {item.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. BLOQUE DE BENEFICIOS */}
      <section className="bg-slate-50 dark:bg-slate-900/50 border-y border-slate-200 dark:border-slate-800 py-16 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2042a3] dark:text-blue-400 tracking-tight">
              Por qué elegir COCO-OFICIOS
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-400 mt-2">
              Pensado para generar confianza real entre vecinos y trabajadores locales.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Star,
                title: 'Calificaciones y comentarios',
                desc: 'Cada cliente puede calificar al profesional y contar cómo fue su experiencia real.',
              },
              {
                icon: MapPin,
                title: 'Servicios por ciudad',
                desc: 'Encontrá fácilmente las categorías disponibles y profesionales que llegan hasta tu zona.',
              },
              {
                icon: Users,
                title: 'Vos elegís con quién trabajar',
                desc: 'Compará trabajos previos, horarios, medios de pago y presupuestos con total libertad.',
              },
              {
                icon: FileCheck2,
                title: 'Perfil profesional con datos reales',
                desc: 'Fotos de obras, galería, ubicación de taller y contacto directo verificado por WhatsApp.',
              },
            ].map((b) => {
              const Icon = b.icon;
              return (
                <div
                  key={b.title}
                  className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#eef2fc] dark:bg-slate-800 text-[#2042a3] dark:text-blue-400 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2 leading-snug">
                    {b.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{b.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. NEGOCIOS QUE YA SE SUMARON */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2042a3] dark:text-blue-400 tracking-tight">
              Negocios que ya se sumaron
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-400 mt-2">
              Comercios del rubro que nos acompañan y lucen el cartel de COCO-OFICIOS en su
              local.
            </p>
          </div>
          <a
            href={buildWhatsappUrl(
              subscriptionConfig.adminWhatsapp,
              'Hola! Tengo un comercio y quiero sumar el cartel de COCO-OFICIOS en mi local.'
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-[#2042a3] dark:text-blue-400 hover:underline whitespace-nowrap"
          >
            Quiero sumar mi comercio →
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {partnerBusinesses.map((biz) => (
            <div
              key={biz.id}
              className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col"
            >
              <div className="w-10 h-10 rounded-lg bg-[#eef2fc] dark:bg-slate-800 text-[#2042a3] dark:text-blue-400 flex items-center justify-center mb-3.5">
                <Store className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{biz.name}</h3>
              <p className="text-xs font-medium text-[#2042a3] dark:text-blue-400 mt-0.5">{biz.rubro}</p>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-1">
                <p>{biz.address}, {biz.city}</p>
                <p className="tabular-nums font-medium text-slate-700 dark:text-slate-300">Tel: {biz.phone}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. BANNER CTA PARA PROFESIONALES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="rounded-3xl bg-[#2042a3] text-white px-6 py-12 sm:px-12 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-5">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              ¿Ofrecés servicios? Sumate
            </h2>
            <p className="text-base sm:text-lg text-white/90 italic font-medium max-w-2xl">
              &ldquo;Nosotros te hacemos visible, vos encargate de hacer lo que mejor te
              sale...&rdquo;
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-sm sm:text-base font-medium text-white/95">
              {[
                'Publicá gratis (1er mes gratis)',
                'Sin comisiones ocultas',
                'Elegís qué trabajos vas a tomar',
                'Contacto directo con clientes',
              ].map((pt) => (
                <li key={pt} className="flex items-center gap-2.5">
                  <Check className="w-5 h-5 text-white shrink-0" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate({ page: 'auth', mode: 'register' })}
              className="w-full sm:w-auto px-7 py-4 rounded-xl bg-white text-[#2042a3] font-extrabold text-sm sm:text-base hover:bg-slate-100 transition-colors inline-flex items-center justify-center gap-2"
            >
              <span>Quiero ofrecer mis servicios</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <p className="text-xs text-white/80 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>Completás tu perfil en menos de 5 minutos</span>
            </p>
          </div>
        </div>
      </section>

      {/* Modal: Publicar pedido en la zona */}
      {showRequestModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowRequestModal(false)}
        >
          <div
            className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-[#2042a3] dark:text-blue-400">
                Publicar un pedido en tu zona
              </h3>
              <button
                type="button"
                onClick={() => setShowRequestModal(false)}
                className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={submitPublicRequest} className="p-6 space-y-4">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Contanos qué necesitás. Tu pedido llegará al panel{' '}
                <strong className="text-slate-900 dark:text-white">Pedidos en tu zona</strong> y hasta 3 profesionales del rubro podrán
                tomarlo para escribirte por WhatsApp.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Tu nombre *
                  </label>
                  <input
                    required
                    type="text"
                    value={reqClientName}
                    onChange={(e) => setReqClientName(e.target.value)}
                    placeholder="Ej: Marina López"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Tu WhatsApp *
                  </label>
                  <input
                    required
                    type="tel"
                    value={reqClientPhone}
                    onChange={(e) => setReqClientPhone(e.target.value)}
                    placeholder="Ej: 3549551122"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Rubro / Oficio *
                  </label>
                  <select
                    required
                    value={reqCategory}
                    onChange={(e) => setReqCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:border-[#2042a3] focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Ciudad *
                  </label>
                  <select
                    required
                    value={reqCity}
                    onChange={(e) => setReqCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:border-[#2042a3] focus:outline-none"
                  >
                    {cities.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  ¿Qué trabajo necesitás? *
                </label>
                <textarea
                  required
                  rows={3}
                  value={reqDescription}
                  onChange={(e) => setReqDescription(e.target.value)}
                  placeholder="Describí brevemente el problema, medidas o urgencia..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                />
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRequestModal(false)}
                  className="px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2042a3] rounded-lg hover:bg-[#17317c]"
                >
                  <Send className="w-4 h-4" />
                  <span>Publicar pedido</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Botón flotante sutil para WhatsApp de consulta solo en móvil si es útil? No, lo mantenemos limpio según el cap móvil */}
    </div>
  );
}
