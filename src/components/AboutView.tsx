import { ArrowRight, Handshake, Award, Wrench, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HERO_IMAGE_URL } from '../data/seedData';

export function AboutView() {
  const { navigate } = useApp();

  return (
    <div className="animate-fade-in">
      {/* Encabezado */}
      <section className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 py-14 sm:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm font-bold text-[#2042a3] dark:text-blue-400 mb-3">Sobre Nuestro proyecto COCO OFICIOS</p>
          <h1
            className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight mb-5"
            style={{ textWrap: 'balance' }}
          >
            Conectamos trabajo real con personas que buscan soluciones cerca suyo
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Nacimos en Cruz del Eje para hacer más simple algo que todos vivimos: encontrar
            a alguien de confianza cuando hace falta un arreglo, una obra o un servicio en
            casa.
          </p>
        </div>
      </section>

      {/* Nuestra Historia */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2042a3] dark:text-blue-400 tracking-tight">
              Nuestra Historia
            </h2>
            <p className="text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              Muchas veces, conseguir un buen albañil, plomero, electricista o carpintero,
              satisfacer una necesidad del momento o incluso buscar un servicio de cualquier
              tipo termina siendo una cadena de mensajes preguntando en grupos o pidiendo un
              número. Al mismo tiempo, cientos de trabajadores independientes hacen
              un laburo excelente, pero pierden oportunidades por no tener un lugar claro
              donde mostrar lo que saben hacer.
            </p>
            <p className="text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              Así nació <strong>COCO OFICIOS</strong>: una agenda pensada para nuestras
              ciudades y pueblos, donde cada profesional o emprendedor tiene su propio perfil
              con fotos reales, zonas de cobertura y reseñas de clientes, y donde cualquier vecino
              puede encontrar ayuda en segundos y escribirle directo por WhatsApp.
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 aspect-[16/10]">
              <img
                src={HERO_IMAGE_URL}
                alt="Collage de profesionales de distintos oficios y servicios trabajando"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Nuestra Misión */}
      <section className="bg-slate-50 dark:bg-slate-900/60 border-y border-slate-200 dark:border-slate-800 py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2042a3] dark:text-blue-400 tracking-tight">
              Nuestra Misión
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-400 mt-2">
              Tres principios simples que guían cada decisión dentro de la plataforma.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Handshake,
                title: 'El trato directo',
                desc: 'Creemos que las mejores soluciones se acuerdan mano a mano. Por eso no cobramos comisiones por trabajo ni nos metemos en el presupuesto entre cliente y profesional o los emprendedores, comercios, etc.',
              },
              {
                icon: Award,
                title: 'La reputación real',
                desc: 'El trabajo bien hecho merece recomendarse. Cada calificación y comentario nace de vecinos reales para premiar la puntualidad, la honestidad, la prolijidad y la calidad.',
              },
              {
                icon: Wrench,
                title: 'El valor del oficio',
                desc: 'Los oficios sostienen nuestros hogares, comercios y comunidades. Damos visibilidad profesional a quienes ponen sus manos y su experiencia todos los días.',
              },
            ].map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="bg-white dark:bg-slate-900 p-7 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#eef2fc] dark:bg-slate-800 text-[#2042a3] dark:text-blue-400 flex items-center justify-center mb-5">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{pillar.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{pillar.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ¿De qué lado estás hoy? */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2042a3] dark:text-blue-400 tracking-tight">
            ¿De qué lado estás hoy?
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-400 mt-2">
            Elegí tu camino y empezá a usar COCO OFICIOS ahora mismo.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col">
            <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#2042a3] dark:text-blue-400 flex items-center justify-center mb-5">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">¿Sos cliente?</h3>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed mb-8 flex-1">
              Buscá el oficio o servicio que necesitás en tu ciudad, revisá fotos de trabajos reales y
              calificaciones de otros vecinos, y escribile directo al profesional. Gratis
              siempre.
            </p>
            <button
              type="button"
              onClick={() => navigate({ page: 'home' })}
              className="w-full sm:w-auto self-start inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#2042a3] text-white font-bold text-sm hover:bg-[#17317c] transition-colors"
            >
              <span>Encontrá un profesional</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="p-8 rounded-2xl border border-[#2042a3] dark:border-blue-500/60 bg-[#eef2fc] dark:bg-slate-800/80 flex flex-col">
            <div className="w-12 h-12 rounded-xl bg-[#2042a3] text-white flex items-center justify-center mb-5">
              <Wrench className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-extrabold text-[#2042a3] dark:text-blue-300 mb-2">
              ¿Sos profesional?
            </h3>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed mb-8 flex-1">
              Mostrá tus oficios y/o servicios en todas las zonas donde trabajás, podés seleccionar varias categorias, cargá tu galería y 
              recibí consultas directas a tu WhatsApp. Creá tu perfil gratis, sin costos ni
              comisiones.
            </p>
            <button
              type="button"
              onClick={() => navigate({ page: 'auth', mode: 'register' })}
              className="w-full sm:w-auto self-start inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#2042a3] text-white font-bold text-sm hover:bg-[#17317c] transition-colors"
            >
              <span>Ofrecé tu servicio</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
