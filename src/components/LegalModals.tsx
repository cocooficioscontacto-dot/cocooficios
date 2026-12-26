import { useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function LegalModals() {
  const { legalModal, setLegalModal, suggestZone, currentProfessional } = useApp();
  const [zoneName, setZoneName] = useState('');
  const [province, setProvince] = useState('Córdoba');

  if (!legalModal) return null;

  const close = () => setLegalModal(null);

  const handleSuggestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!zoneName.trim()) return;
    suggestZone(
      zoneName,
      province,
      currentProfessional
        ? `${currentProfessional.firstName} ${currentProfessional.lastName}`
        : 'Visitante'
    );
    setZoneName('');
    close();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      onClick={close}
    >
      <div
        className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-lg font-bold text-[#2042a3] dark:text-blue-400">
            {legalModal === 'terms' && 'Términos y condiciones'}
            {legalModal === 'privacy' && 'Políticas de privacidad'}
            {legalModal === 'suggest-zone' && 'Sugerir una nueva zona'}
          </h2>
          <button
            type="button"
            onClick={close}
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors"
            aria-label="Cerrar ventana"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-5 max-h-[70vh] overflow-y-auto text-sm text-slate-700 dark:text-slate-300 leading-relaxed space-y-4">
          {legalModal === 'terms' && (
            <>
              <p>
                <strong>1. Objeto del servicio.</strong> COCO-OFICIOS es una plataforma
                directorio digital que facilita el contacto directo entre personas que
                requieren un oficio o servicio y profesionales independientes registrados.
              </p>
              <p>
                <strong>2. Trato directo y sin comisiones.</strong> El uso del buscador y el
                contacto con profesionales es totalmente gratuito para los clientes.
                COCO-OFICIOS no interviene en la fijación de presupuestos, formas de pago ni
                en la ejecución de los trabajos acordados entre las partes.
              </p>
              <p>
                <strong>3. Suscripción de profesionales.</strong> Cada profesional cuenta con
                un primer mes de prueba gratuito. Luego, para mantener su perfil visible en
                las búsquedas públicas, abona una cuota mensual fija por transferencia
                bancaria del 1 al 10 de cada mes.
              </p>
              <p>
                <strong>4. Responsabilidad y reputación.</strong> Los profesionales se
                comprometen a publicar información verídica sobre sus rubros, zonas de
                trabajo y condiciones de atención. Las calificaciones y reseñas deben
                respetar las normas de convivencia y basarse en experiencias reales.
              </p>
            </>
          )}

          {legalModal === 'privacy' && (
            <>
              <p>
                <strong>1. Datos que recopilamos.</strong> Recopilamos únicamente la
                información necesaria para crear tu perfil profesional (nombre, correo,
                teléfono, WhatsApp comercial, rubros, zonas y fotos de trabajos) o para
                publicar reseñas y pedidos.
              </p>
              <p>
                <strong>2. Visibilidad del teléfono.</strong> Al registrarte como profesional,
                tu número de contacto no se hace público hasta que completás tu perfil y
                confirmás tu WhatsApp de atención a clientes.
              </p>
              <p>
                <strong>3. Almacenamiento y uso.</strong> En esta versión de demostración los
                datos se guardan localmente en tu navegador mediante <code>localStorage</code>
                . Nunca vendemos ni cedemos información personal a terceros con fines
                publicitarios.
              </p>
              <p>
                <strong>4. Eliminación de cuenta.</strong> Podés solicitar o ejecutar la
                eliminación permanente de tu cuenta, reseñas y configuraciones en cualquier
                momento desde la sección <em>Zona de Peligro</em> de tu Dashboard.
              </p>
            </>
          )}

          {legalModal === 'suggest-zone' && (
            <form onSubmit={handleSuggestSubmit} className="space-y-4">
              <p className="text-slate-600 dark:text-slate-400">
                ¿Tu localidad o barrio todavía no figura en la lista? Decinos cuál es y la
                evaluamos para sumarla lo antes posible.
              </p>
              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                  Localidad o ciudad *
                </label>
                <input
                  type="text"
                  required
                  value={zoneName}
                  onChange={(e) => setZoneName(e.target.value)}
                  placeholder="Ej: Serrezuela, Villa Carlos Paz..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                  Provincia
                </label>
                <input
                  type="text"
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  placeholder="Córdoba"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:border-[#2042a3] focus:outline-none"
                />
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={close}
                  className="px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#2042a3] rounded-lg hover:bg-[#17317c] transition-colors"
                >
                  Enviar sugerencia
                </button>
              </div>
            </form>
          )}
        </div>

        {legalModal !== 'suggest-zone' && (
          <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/70 border-t border-slate-200 dark:border-slate-800 flex justify-end">
            <button
              type="button"
              onClick={close}
              className="px-5 py-2 text-sm font-semibold text-white bg-[#2042a3] rounded-lg hover:bg-[#17317c] transition-colors"
            >
              Entendido
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
