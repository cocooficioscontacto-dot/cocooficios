import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Menu, X, User, LogOut, Moon, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogo } from './BrandLogo';

export function Header() {
  const {
    route,
    navigate,
    currentProfessional,
    logoutProfessional,
    darkMode,
    toggleDarkMode,
  } = useApp();
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const isLoggedIn = Boolean(currentProfessional);

  const handleNav = (fn: () => void) => {
    setMobileOpen(false);
    setAccountOpen(false);
    fn();
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#0b1120]/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[72px] sm:h-[82px] py-2 sm:py-0 flex items-center justify-between gap-3 sm:gap-6">
        {/* Izquierda: Logotipo COCO OFICIOS */}
        <button
          type="button"
          onClick={() => handleNav(() => navigate({ page: 'home' }))}
          className="focus-visible:outline-[#2042a3] rounded-md min-w-0 text-left"
          aria-label="Ir al inicio de COCO OFICIOS"
        >
          <BrandLogo />
        </button>

        {/* Derecha: Navegación escritorio */}
        {!isLoggedIn ? (
          <div className="hidden lg:flex items-center gap-6 shrink-0">
            <nav className="flex items-center gap-6 text-sm font-medium text-slate-700 dark:text-slate-200">
              <button
                type="button"
                onClick={() => handleNav(() => navigate({ page: 'about' }))}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#2042a3] dark:hover:text-blue-400 ${
                  route.page === 'about'
                    ? 'text-[#2042a3] dark:text-blue-400 font-semibold'
                    : 'text-slate-700 dark:text-slate-200'
                }`}
              >
                ¿Quiénes somos?
              </button>
              <button
                type="button"
                onClick={() =>
                  handleNav(() => navigate({ page: 'auth', mode: 'register' }))
                }
                className="whitespace-nowrap shrink-0 transition-colors text-slate-700 dark:text-slate-200 hover:text-[#2042a3] dark:hover:text-blue-400"
              >
                Ofrecé tu servicio gratis
              </button>
            </nav>

            {/* Botón Modo Nocturno / Modo Día */}
            <button
              type="button"
              onClick={toggleDarkMode}
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-amber-300 hover:border-[#2042a3] dark:hover:border-blue-400 transition-colors shrink-0"
              aria-label={darkMode ? 'Cambiar a modo día' : 'Cambiar a modo nocturno'}
              title={darkMode ? 'Cambiar a modo día' : 'Cambiar a modo nocturno'}
            >
              {darkMode ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>

            <button
              type="button"
              onClick={() => handleNav(() => navigate({ page: 'auth', mode: 'login' }))}
              className="whitespace-nowrap shrink-0 px-5 py-2.5 text-sm font-semibold text-white bg-[#2042a3] rounded-lg hover:bg-[#17317c] transition-colors"
            >
              Iniciar sesión / Crear cuenta
            </button>
          </div>
        ) : (
          <div className="hidden lg:flex items-center gap-6 shrink-0">
            <nav className="flex items-center gap-6 text-sm font-medium text-slate-700 dark:text-slate-200">
              <button
                type="button"
                onClick={() => handleNav(() => navigate({ page: 'about' }))}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#2042a3] dark:hover:text-blue-400 ${
                  route.page === 'about'
                    ? 'text-[#2042a3] dark:text-blue-400 font-semibold'
                    : ''
                }`}
              >
                Nosotros
              </button>
              <button
                type="button"
                onClick={() => handleNav(() => navigate({ page: 'orders' }))}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#2042a3] dark:hover:text-blue-400 ${
                  route.page === 'orders'
                    ? 'text-[#2042a3] dark:text-blue-400 font-semibold'
                    : ''
                }`}
              >
                Pedidos
              </button>
            </nav>

            {/* Botón Modo Nocturno / Modo Día */}
            <button
              type="button"
              onClick={toggleDarkMode}
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-amber-300 hover:border-[#2042a3] dark:hover:border-blue-400 transition-colors shrink-0"
              aria-label={darkMode ? 'Cambiar a modo día' : 'Cambiar a modo nocturno'}
              title={darkMode ? 'Cambiar a modo día' : 'Cambiar a modo nocturno'}
            >
              {darkMode ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setAccountOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 px-4 py-2.5 text-sm font-semibold text-white bg-[#2042a3] rounded-lg hover:bg-[#17317c] transition-colors"
                aria-expanded={accountOpen}
              >
                <span>Mi cuenta</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${accountOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {accountOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg py-1.5 z-50 animate-fade-in">
                  <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Conectado como
                    </p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {currentProfessional?.firstName} {currentProfessional?.lastName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleNav(() => navigate({ page: 'dashboard' }))}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-[#eef2fc] dark:hover:bg-slate-800 hover:text-[#2042a3] dark:hover:text-blue-400 transition-colors text-left"
                  >
                    <User className="w-4 h-4" />
                    <span>Ver perfil</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav(() => logoutProfessional())}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Cerrar sesión</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Controles móviles/tablet: Luna/Sol + Menú */}
        <div className="lg:hidden flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleDarkMode}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-amber-300 transition-colors"
            aria-label={darkMode ? 'Cambiar a modo día' : 'Cambiar a modo nocturno'}
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center w-11 h-11 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Menú móvil desplegable */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] px-4 py-4 space-y-2 animate-fade-in">
          {!isLoggedIn ? (
            <>
              <button
                type="button"
                onClick={() => handleNav(() => navigate({ page: 'about' }))}
                className="block w-full text-left px-3 py-3 text-base font-medium text-slate-800 dark:text-slate-100 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                ¿Quiénes somos?
              </button>
              <button
                type="button"
                onClick={() =>
                  handleNav(() => navigate({ page: 'auth', mode: 'register' }))
                }
                className="block w-full text-left px-3 py-3 text-base font-medium text-slate-800 dark:text-slate-100 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Ofrecé tu servicio gratis
              </button>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() =>
                    handleNav(() => navigate({ page: 'auth', mode: 'login' }))
                  }
                  className="w-full px-4 py-3 text-base font-semibold text-white bg-[#2042a3] rounded-lg hover:bg-[#17317c] transition-colors"
                >
                  Iniciar sesión / Crear cuenta
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 mb-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">Sesión iniciada</p>
                <p className="text-sm font-bold text-[#2042a3] dark:text-blue-400">
                  {currentProfessional?.firstName} {currentProfessional?.lastName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleNav(() => navigate({ page: 'about' }))}
                className="block w-full text-left px-3 py-3 text-base font-medium text-slate-800 dark:text-slate-100 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Nosotros
              </button>
              <button
                type="button"
                onClick={() => handleNav(() => navigate({ page: 'orders' }))}
                className="block w-full text-left px-3 py-3 text-base font-medium text-slate-800 dark:text-slate-100 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Pedidos
              </button>
              <button
                type="button"
                onClick={() => handleNav(() => navigate({ page: 'dashboard' }))}
                className="block w-full text-left px-3 py-3 text-base font-medium text-[#2042a3] dark:text-blue-400 rounded-lg hover:bg-[#eef2fc] dark:hover:bg-slate-800"
              >
                Ver perfil
              </button>
              <button
                type="button"
                onClick={() => handleNav(() => logoutProfessional())}
                className="block w-full text-left px-3 py-3 text-base font-medium text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40"
              >
                Cerrar sesión
              </button>
            </>
          )}
        </div>
      )}
    </header>
  );
}
