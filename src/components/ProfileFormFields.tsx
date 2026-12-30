import { useState, useRef, useEffect } from 'react';
import {
  Check,
  ChevronDown,
  Plus,
  Trash2,
  Upload,
  Search,
  X,
  Image as ImageIcon,
} from 'lucide-react';
import { DayKey, ScheduleBlock, PaymentMethod, BudgetPolicy } from '../types';
import {
  DAY_OPTIONS,
  PAYMENT_METHODS_LIST,
  BUDGET_POLICIES_LIST,
} from '../data/seedData';
import { useApp } from '../context/AppContext';
import {
  generateId,
  MAX_GALLERY_IMAGES,
  readGalleryImageAsDataUrl,
  readImageAsDataUrl,
} from '../utils/format';

/* ----------------------------- Multi-select Zonas ----------------------------- */
export function ZonesMultiSelect({
  selected,
  onChange,
}: {
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  const { cities, setLegalModal } = useApp();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const toggleZone = (name: string) => {
    if (selected.includes(name)) {
      onChange(selected.filter((z) => z !== name));
    } else {
      onChange([...selected, name]);
    }
  };

  return (
    <div ref={wrapperRef} className="space-y-2">
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="w-full min-h-[46px] px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-left text-sm flex items-center justify-between gap-2 hover:border-[#2042a3] transition-colors"
        >
          <span className={selected.length ? 'text-slate-900 dark:text-white font-medium' : 'text-slate-500 dark:text-slate-400'}>
            {selected.length > 0
              ? selected.join(', ')
              : 'Seleccioná una o varias zonas donde trabajás'}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 transition-transform ${
              open ? 'rotate-180' : ''
            }`}
          />
        </button>

        {open && (
          <div className="absolute left-0 right-0 mt-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-20 max-h-60 overflow-y-auto py-1.5">
            {cities.map((city) => {
              const checked = selected.includes(city.name);
              return (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => toggleZone(city.name)}
                  className="w-full px-3.5 py-2.5 text-left text-sm flex items-center justify-between hover:bg-[#eef2fc] dark:hover:bg-slate-700 transition-colors"
                >
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">{city.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{city.province}</p>
                  </div>
                  <span
                    className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 ${
                      checked
                        ? 'bg-[#2042a3] border-[#2042a3] text-white'
                        : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                    }`}
                  >
                    {checked && <Check className="w-3.5 h-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => setLegalModal('suggest-zone')}
        className="text-xs font-semibold text-[#2042a3] dark:text-blue-400 hover:underline"
      >
        ¿No encontrás tu zona? Sugerila haciendo click aquí
      </button>
    </div>
  );
}

/* --------------------- Selector buscable de Oficios --------------------- */
export function CategoriesCheckboxSelector({
  selected,
  onChange,
}: {
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  const { categories } = useApp();
  const [query, setQuery] = useState('');

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  const toggle = (name: string) => {
    if (selected.includes(name)) {
      onChange(selected.filter((item) => item !== name));
    } else {
      onChange([...selected, name]);
    }
  };

  return (
    <div className="space-y-3">
      <div className="rounded-xl bg-[#eef2fc]/80 dark:bg-slate-800/80 border border-[#2042a3]/20 dark:border-blue-500/30 px-4 py-3 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
        <strong className="text-[#2042a3] dark:text-blue-300">Podés elegir varias categorías en este mismo perfil.</strong>{' '}
        Si ofrecés más de un servicio u oficio, no hace falta que crees un perfil distinto para cada uno: marcá todos los que realizás acá. Solo conviene crear perfiles separados si manejás negocios o emprendimientos distintos.
      </div>
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar oficio o servicio..."
          className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto p-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl">
        {filtered.map((cat) => {
          const checked = selected.includes(cat.name);
          return (
            <label
              key={cat.id}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-sm cursor-pointer transition-colors ${
                checked
                  ? 'bg-[#eef2fc] dark:bg-blue-950/60 border-[#2042a3] dark:border-blue-500 text-[#2042a3] dark:text-blue-300 font-semibold'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggle(cat.name)}
                className="w-4 h-4 accent-[#2042a3] rounded shrink-0"
              />
              <span className="truncate">{cat.name}</span>
            </label>
          );
        })}
        {filtered.length === 0 && (
          <p className="col-span-full text-sm text-slate-500 dark:text-slate-400 p-3 text-center">
            No encontramos oficios con ese nombre.
          </p>
        )}
      </div>

      {selected.length > 0 && (
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Seleccionados ({selected.length}):{' '}
          <strong className="text-slate-900 dark:text-white">{selected.join(', ')}</strong>
        </p>
      )}
    </div>
  );
}

/* --------------------- Carga de foto de perfil --------------------- */
export function ProfilePhotoUploader({
  value,
  onChange,
}: {
  value?: string;
  onChange: (next?: string) => void;
}) {
  const { showToast } = useApp();
  const [justUploaded, setJustUploaded] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageAsDataUrl(file, 400, 0.68);
      onChange(dataUrl);
      setJustUploaded(true);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error al cargar la imagen.', 'error');
    }
    e.target.value = '';
  };

  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="w-20 h-20 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 overflow-hidden flex items-center justify-center shrink-0">
        {value ? (
          <img src={value} alt="Vista previa" className="w-full h-full object-cover" />
        ) : (
          <ImageIcon className="w-7 h-7 text-slate-400" />
        )}
      </div>
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#eef2fc] dark:bg-slate-800 text-[#2042a3] dark:text-blue-400 text-sm font-semibold hover:bg-[#dfe7f9] dark:hover:bg-slate-700 cursor-pointer transition-colors">
            <Upload className="w-4 h-4" />
            <span>{value ? 'Cambiar foto o logo' : 'Subir foto o logo'}</span>
            <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
          </label>
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange(undefined);
                setJustUploaded(false);
              }}
              className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline"
            >
              Quitar
            </button>
          )}
          {(justUploaded || value) && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              <Check className="w-3.5 h-3.5" />
              <span>OK</span>
            </span>
          )}
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">JPG, PNG o WebP. Máximo 5 MB.</p>
      </div>
    </div>
  );
}

/* --------------------- Carga de galería (hasta 2 livianas) --------------------- */
export function GalleryUploader({
  images,
  onChange,
}: {
  images: string[];
  onChange: (next: string[]) => void;
}) {
  const { showToast } = useApp();
  const [justUploaded, setJustUploaded] = useState(false);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList?.length) return;

    const remaining = MAX_GALLERY_IMAGES - images.length;
    if (remaining <= 0) {
      showToast(`Ya alcanzaste el máximo de ${MAX_GALLERY_IMAGES} imágenes en la galería.`, 'info');
      e.target.value = '';
      return;
    }

    const toProcess = Array.from(fileList).slice(0, remaining);
    try {
      const results: string[] = [];
      for (const file of toProcess) {
        const url = await readGalleryImageAsDataUrl(file);
        results.push(url);
      }
      onChange([...images, ...results].slice(0, MAX_GALLERY_IMAGES));
      setJustUploaded(true);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error al subir imágenes.', 'error');
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <label
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
            images.length >= MAX_GALLERY_IMAGES
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
              : 'bg-[#eef2fc] dark:bg-slate-800 text-[#2042a3] dark:text-blue-400 hover:bg-[#dfe7f9] dark:hover:bg-slate-700 cursor-pointer'
          }`}
        >
          <Upload className="w-4 h-4" />
          <span>Agregar fotos ({images.length}/{MAX_GALLERY_IMAGES})</span>
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={images.length >= MAX_GALLERY_IMAGES}
            onChange={handleFiles}
            className="hidden"
          />
        </label>
        {(justUploaded || images.length > 0) && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300">
            <Check className="w-3.5 h-3.5" />
            <span>OK ({images.length}/{MAX_GALLERY_IMAGES} cargadas)</span>
          </span>
        )}
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Podés subir hasta {MAX_GALLERY_IMAGES} imágenes livianas de tus trabajos (se optimizan automáticamente para reducir el consumo).
      </p>

      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          {images.map((src, idx) => (
            <div
              key={`${idx}-${src.slice(-12)}`}
              className="relative aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 group"
            >
              <img src={src} alt={`Galería ${idx + 1}`} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => onChange(images.filter((_, i) => i !== idx))}
                className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-900/75 text-white hover:bg-red-600 transition-colors"
                aria-label="Eliminar foto"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* --------------------- Constructor de Horarios --------------------- */
export function ScheduleBuilder({
  schedules,
  onChange,
}: {
  schedules: ScheduleBlock[];
  onChange: (next: ScheduleBlock[]) => void;
}) {
  const toggleDay = (blockId: string, day: DayKey) => {
    onChange(
      schedules.map((sch) => {
        if (sch.id !== blockId) return sch;
        const exists = sch.days.includes(day);
        return {
          ...sch,
          days: exists ? sch.days.filter((d) => d !== day) : [...sch.days, day],
        };
      })
    );
  };

  const updateTime = (blockId: string, field: 'from' | 'to', value: string) => {
    onChange(
      schedules.map((sch) => (sch.id === blockId ? { ...sch, [field]: value } : sch))
    );
  };

  const addBlock = () => {
    onChange([
      ...schedules,
      { id: generateId('sch'), days: ['S'], from: '09:00', to: '13:00' },
    ]);
  };

  const removeBlock = (blockId: string) => {
    onChange(schedules.filter((s) => s.id !== blockId));
  };

  return (
    <div className="space-y-3">
      {schedules.map((sch, idx) => (
        <div
          key={sch.id}
          className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              Horario {idx + 1}
            </span>
            {schedules.length > 1 && (
              <button
                type="button"
                onClick={() => removeBlock(sch.id)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400 hover:underline"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Quitar</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {DAY_OPTIONS.map((d) => {
              const active = sch.days.includes(d.key);
              return (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => toggleDay(sch.id, d.key)}
                  title={d.label}
                  className={`w-9 h-9 rounded-lg text-xs font-bold transition-colors border ${
                    active
                      ? 'bg-[#2042a3] border-[#2042a3] text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-[#2042a3]'
                  }`}
                >
                  {d.key === 'X' ? 'M' : d.key}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Desde
              </label>
              <input
                type="time"
                value={sch.from}
                onChange={(e) => updateTime(sch.id, 'from', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm tabular-nums focus:border-[#2042a3] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Hasta
              </label>
              <input
                type="time"
                value={sch.to}
                onChange={(e) => updateTime(sch.id, 'to', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm tabular-nums focus:border-[#2042a3] focus:outline-none"
              />
            </div>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addBlock}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2042a3] dark:text-blue-400 hover:underline"
      >
        <Plus className="w-4 h-4" />
        <span>Agregar otro horario</span>
      </button>
    </div>
  );
}

/* --------------------- Medios de pago --------------------- */
export function PaymentMethodsField({
  selected,
  onChange,
}: {
  selected: PaymentMethod[];
  onChange: (next: PaymentMethod[]) => void;
}) {
  const toggle = (method: PaymentMethod) => {
    if (selected.includes(method)) {
      onChange(selected.filter((m) => m !== method));
    } else {
      onChange([...selected, method]);
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      {PAYMENT_METHODS_LIST.map((method) => {
        const checked = selected.includes(method);
        return (
          <label
            key={method}
            className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border text-sm cursor-pointer transition-colors ${
              checked
                ? 'bg-[#eef2fc] dark:bg-blue-950/60 border-[#2042a3] dark:border-blue-500 text-[#2042a3] dark:text-blue-300 font-semibold'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600'
            }`}
          >
            <input
              type="checkbox"
              checked={checked}
              onChange={() => toggle(method)}
              className="w-4 h-4 accent-[#2042a3] rounded shrink-0"
            />
            <span className="leading-snug">{method}</span>
          </label>
        );
      })}
    </div>
  );
}

/* --------------------- Política de presupuesto --------------------- */
export function BudgetPolicySelect({
  value,
  onChange,
}: {
  value: BudgetPolicy;
  onChange: (next: BudgetPolicy) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as BudgetPolicy)}
      className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
    >
      {BUDGET_POLICIES_LIST.map((pol) => (
        <option key={pol} value={pol}>
          {pol}
        </option>
      ))}
    </select>
  );
}

/* --------------------- Toggle Switch reutilizable --------------------- */
export function ToggleSwitch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
      <div>
        <p className="text-sm font-bold text-slate-900 dark:text-white">{label}</p>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
          checked ? 'bg-[#2042a3]' : 'bg-slate-300 dark:bg-slate-600'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}
