import { useState, useEffect } from 'react';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function AuthView({ initialMode }: { initialMode: 'register' | 'login' }) {
  const {
    registerProfessional,
    loginProfessional,
    loginWithGoogleSimulated,
    setLegalModal,
    navigate,
  } = useApp();

  const [mode, setMode] = useState<'register' | 'login'>(initialMode);
  const [error, setError] = useState('');

  // Campos de registro
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);

  // Campos de login
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  useEffect(() => {
    setMode(initialMode);
    setError('');
  }, [initialMode]);

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!firstName.trim() || !lastName.trim() || !email.trim() || !phone.trim()) {
      setError('Por favor completá todos los campos obligatorios.');
      return;
    }
    if (password.length < 4) {
      setError('La contraseña debe tener al menos 4 caracteres.');
      return;
    }
    if (password !== repeatPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    if (!acceptTerms) {
      setError('Debés aceptar los términos, condiciones y normas de la comunidad.');
      return;
    }

    const res = registerProfessional({ firstName, lastName, email, phone, password });
    if (!res.ok) setError(res.error || 'No se pudo crear la cuenta.');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = loginProfessional(loginEmail, loginPassword);
    if (!res.ok) setError(res.error || 'Credenciales incorrectas.');
  };

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-10 sm:py-14 animate-fade-in">
      <button
        type="button"
        onClick={() => navigate({ page: 'home' })}
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2042a3] dark:hover:text-blue-400 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Volver al inicio</span>
      </button>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-[0_8px_30px_rgba(15,23,42,0.05)]">
        <div className="text-center mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#2042a3] dark:text-blue-400 tracking-tight">
            {mode === 'register' ? 'Unite como profesional' : 'Iniciar sesión'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
            {mode === 'register'
              ? 'Publicá tus servicios con el primer mes gratis y recibí clientes directo en tu WhatsApp.'
              : 'Ingresá a tu panel para gestionar tu perfil, pedidos y suscripción.'}
          </p>
        </div>

        {/* Botón Continuar con Google (simulado) */}
        <button
          type="button"
          onClick={loginWithGoogleSimulated}
          className="w-full h-12 px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-3 transition-colors mb-5"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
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

        <div className="relative flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
          <span className="text-xs font-medium text-slate-400">o con tu correo</span>
          <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-800 dark:text-red-300 flex items-start gap-2.5">
            <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {mode === 'register' ? (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Nombre *
                </label>
                <input
                  required
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Ej: Lucas"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Apellido *
                </label>
                <input
                  required
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Ej: Díaz"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Email *
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tucorreo@ejemplo.com"
                className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Teléfono *
              </label>
              <input
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Ej: 3549123456"
                className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
              />
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-snug">
                Es el número al que te van a escribir los clientes. No se publica hasta que
                completes tu perfil.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Contraseña *
                </label>
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Repetir contraseña *
                </label>
                <input
                  required
                  type="password"
                  value={repeatPassword}
                  onChange={(e) => setRepeatPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                />
              </div>
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#2042a3] rounded"
              />
              <span className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Acepto los{' '}
                <button
                  type="button"
                  onClick={() => setLegalModal('terms')}
                  className="font-semibold text-[#2042a3] dark:text-blue-400 underline"
                >
                  términos y condiciones
                </button>{' '}
                y las normas de convivencia de COCO-OFICIOS.
              </span>
            </label>

            <button
              type="submit"
              className="w-full h-12 rounded-xl bg-[#2042a3] text-white font-bold text-sm hover:bg-[#17317c] transition-colors mt-2"
            >
              Crear cuenta y completar perfil
            </button>

            <p className="text-center text-sm text-slate-600 dark:text-slate-400 pt-2">
              ¿Ya tenés cuenta?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className="font-bold text-[#2042a3] dark:text-blue-400 hover:underline"
              >
                Comenzar
              </button>
            </p>
          </form>
        ) : (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Email
              </label>
              <input
                required
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="tucorreo@ejemplo.com"
                className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Contraseña
              </label>
              <input
                required
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full h-12 rounded-xl bg-[#2042a3] text-white font-bold text-sm hover:bg-[#17317c] transition-colors"
            >
              Ingresar a mi cuenta
            </button>

            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3.5 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
              <p className="font-semibold text-slate-800 dark:text-slate-100">
                Cuenta profesional de prueba (Juan Funes):
              </p>
              <p>
                Email: <span className="font-semibold">juan.funes@correo.com</span> · Clave:{' '}
                <span className="font-semibold">demo</span>
              </p>
              <button
                type="button"
                onClick={() => {
                  setLoginEmail('juan.funes@correo.com');
                  setLoginPassword('demo');
                }}
                className="text-[#2042a3] dark:text-blue-400 font-bold hover:underline"
              >
                Completar datos de prueba
              </button>
            </div>

            <p className="text-center text-sm text-slate-600 dark:text-slate-400 pt-2">
              ¿Todavía no tenés cuenta?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className="font-bold text-[#2042a3] dark:text-blue-400 hover:underline"
              >
                Registrate gratis
              </button>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
