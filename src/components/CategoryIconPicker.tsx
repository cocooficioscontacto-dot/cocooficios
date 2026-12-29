import { useState, useMemo } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import {
  CATEGORY_ICON_OPTIONS,
  getCategoryIcon,
  getCategoryIconLabel,
} from '../utils/format';

interface CategoryIconPickerProps {
  value: string;
  onChange: (iconName: string) => void;
  size?: 'sm' | 'md';
  compact?: boolean;
}

export function CategoryIconPicker({
  value,
  onChange,
  size = 'md',
  compact = false,
}: CategoryIconPickerProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const SelectedIcon = getCategoryIcon(value);
  const selectedLabel = getCategoryIconLabel(value);

  const filtered = useMemo(() => {
    const q = search
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
    if (!q) return CATEGORY_ICON_OPTIONS;
    return CATEGORY_ICON_OPTIONS.filter((opt) => {
      const hay = `${opt.label} ${opt.keywords} ${opt.name}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      return hay.includes(q);
    });
  }, [search]);

  const btnDims = size === 'sm' ? 'h-9 px-2' : 'h-10 px-2.5';
  const iconDims = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';

  return (
    <div className="shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        title={`Elegir ícono (actual: ${selectedLabel})`}
        aria-label={`Elegir ícono para la categoría. Actual: ${selectedLabel}`}
        aria-expanded={open}
        className={`${btnDims} rounded-xl border inline-flex items-center gap-1 transition-colors ${
          open
            ? 'bg-[#2042a3] border-[#2042a3] text-white'
            : 'bg-[#eef2fc] dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-[#2042a3] dark:text-blue-400 hover:border-[#2042a3] dark:hover:border-blue-400'
        }`}
      >
        <SelectedIcon className={iconDims} />
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : 'opacity-70'}`}
        />
      </button>

      {open && (
        <div
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[2px] animate-fade-in`}
          onClick={() => setOpen(false)}
        >
          <div
            className={`w-full ${compact ? 'max-w-md' : 'max-w-lg'} bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[82vh]`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Elegí un ícono de oficio o servicio
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Seleccionado: <span className="font-semibold text-[#2042a3] dark:text-blue-400">{selectedLabel}</span> · {CATEGORY_ICON_OPTIONS.length} íconos disponibles
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Cerrar selector de íconos"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Buscador */}
            <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  autoFocus
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar ícono... (ej: plomería, auto, estética, salud)"
                  className="w-full pl-9 pr-8 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:border-[#2042a3] focus:outline-none"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="p-1 absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    aria-label="Limpiar búsqueda"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Grilla de íconos */}
            <div className="p-3 overflow-y-auto flex-1">
              {filtered.length === 0 ? (
                <p className="text-center text-xs text-slate-500 dark:text-slate-400 py-8">
                  No se encontraron íconos para &ldquo;{search}&rdquo;. Probá con otra palabra.
                </p>
              ) : (
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {filtered.map((opt) => {
                    const IconComp = opt.icon;
                    const isSelected = value === opt.name;
                    return (
                      <button
                        key={opt.name}
                        type="button"
                        onClick={() => {
                          onChange(opt.name);
                          setSearch('');
                          setOpen(false);
                        }}
                        title={opt.label}
                        className={`flex flex-col items-center justify-center gap-1 p-2 rounded-xl border text-center transition-all ${
                          isSelected
                            ? 'bg-[#2042a3] border-[#2042a3] text-white shadow-sm'
                            : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 hover:border-[#2042a3] hover:bg-[#eef2fc] dark:hover:bg-slate-800 hover:text-[#2042a3] dark:hover:text-blue-400'
                        }`}
                      >
                        <IconComp className="w-5 h-5 shrink-0" />
                        <span className="text-[10px] leading-tight font-medium line-clamp-1 w-full">
                          {opt.label.split(' / ')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
