import { Lock, Instagram, Facebook, MessageCircle, Mail } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogo } from './BrandLogo';
import { buildWhatsappUrl } from '../utils/format';

export function Footer() {
  const { navigate, setLegalModal, subscriptionConfig } = useApp();

  return (
    <footer className="bg-slate-50 border-t border-slate-200 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-200">
          <div className="md:col-span-5 space-y-4">
            <button
              type="button"
              onClick={() => navigate({ page: 'home' })}
              className="rounded-md"
            >
              <BrandLogo size="sm" />
            </button>
            <p className="text-sm text-slate-600 leading-relaxed max-w-sm">
              Conectamos a vecinos con profesionales independientes de confianza en su zona.
              Trato directo, sin comisiones ocultas y con calificaciones reales.
            </p>
            <div className="flex items-center gap-4 pt-1">
              <a
                href={buildWhatsappUrl(
                  subscriptionConfig.adminWhatsapp,
                  'Hola! Quiero hacer una consulta sobre COCO-OFICIOS.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-500 hover:text-[#2042a3] transition-colors"
                aria-label="WhatsApp COCO-OFICIOS"
              >
                <MessageCircle className="w-5 h-5" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-500 hover:text-[#2042a3] transition-colors"
                aria-label="Instagram COCO-OFICIOS"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-500 hover:text-[#2042a3] transition-colors"
                aria-label="Facebook COCO-OFICIOS"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="mailto:cocooficios.contacto@gmail.com"
                className="text-slate-500 hover:text-[#2042a3] transition-colors"
                aria-label="Correo de contacto"
              >
                <Mail className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Plataforma</h3>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'home' })}
                  className="hover:text-[#2042a3] transition-colors"
                >
                  Buscar un oficio
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'about' })}
                  className="hover:text-[#2042a3] transition-colors"
                >
                  ¿Quiénes somos?
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'auth', mode: 'register' })}
                  className="hover:text-[#2042a3] transition-colors"
                >
                  Ofrecer mis servicios
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Contacto y legales</h3>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <a
                  href="mailto:cocooficios.contacto@gmail.com"
                  className="hover:text-[#2042a3] transition-colors"
                >
                  cocooficios.contacto@gmail.com
                </a>
              </li>
              <li>
                <a
                  href={buildWhatsappUrl(
                    subscriptionConfig.adminWhatsapp,
                    'Hola, necesito contacto con el equipo de COCO-OFICIOS.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#2042a3] transition-colors"
                >
                  Contacto por WhatsApp
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setLegalModal('terms')}
                  className="hover:text-[#2042a3] transition-colors"
                >
                  Términos y condiciones
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setLegalModal('privacy')}
                  className="hover:text-[#2042a3] transition-colors"
                >
                  Políticas de privacidad
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex items-center justify-between gap-4">
          <p className="text-xs text-slate-500 font-medium">
            copyright © 2026 SANZ-MUR DESARROLLO. TODOS LOS DERECHOS RESERVADOS.
          </p>

          {/* Acceso oculto al Panel de Administrador */}
          <button
            type="button"
            onClick={() => navigate({ page: 'admin' })}
            className="p-1.5 text-slate-300 hover:text-slate-500 transition-colors rounded"
            title=""
            aria-label="Acceso restringido"
          >
            <Lock className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
