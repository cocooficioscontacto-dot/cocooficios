import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function AuthView({ initialMode }: { initialMode: 'register' | 'login' }) {
  const { loginWithGoogle, setLegalModal, navigate } = useApp();

  const isRegister = initialMode === 'register';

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

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-[0_8px_30px_rgba(15,23,42,0.05)] space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#eef2fc] dark:bg-slate-800 text-[#2042a3] dark:text-blue-400 flex items-center justify-center mx-auto mb-3">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#2042a3] dark:text-blue-400 tracking-tight">
            {isRegister ? 'Unite como profesional' : 'Iniciar sesión'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {isRegister
              ? 'Creá tu perfil gratis, sin comisiones ni costos, y recibí clientes directo en tu WhatsApp. Tu perfil se guarda en la nube y es visible desde cualquier dispositivo.'
              : 'Ingresá con tu cuenta de Google para gestionar tu perfil público, reseñas, CAP y pedidos en tu zona.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loginWithGoogle('professional')}
          className="w-full h-12 px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-3 transition-colors shadow-sm"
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

        <p className="text-center text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          Al continuar aceptás los{' '}
          <button
            type="button"
            onClick={() => setLegalModal('terms')}
            className="font-semibold text-[#2042a3] dark:text-blue-400 underline"
          >
            términos y condiciones
          </button>{' '}
          y las{' '}
          <button
            type="button"
            onClick={() => setLegalModal('privacy')}
            className="font-semibold text-[#2042a3] dark:text-blue-400 underline"
          >
            políticas de privacidad
          </button>{' '}
          de COCO OFICIOS.
        </p>

        <p className="text-center text-sm text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
          {isRegister ? '¿Ya tenés cuenta? ' : '¿Todavía no tenés cuenta? '}
          <button
            type="button"
            onClick={() => navigate({ page: 'auth', mode: isRegister ? 'login' : 'register' })}
            className="font-bold text-[#2042a3] dark:text-blue-400 hover:underline"
          >
            {isRegister ? 'Iniciar sesión' : 'Registrate gratis'}
          </button>
        </p>
      </div>
    </div>
  );
}
