import { useState, useMemo } from 'react';
import { Bell, BellOff, ArrowLeft, MapPin, MessageCircle, Inbox } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildWhatsappUrl, formatDateES } from '../utils/format';

export function OrdersView() {
  const {
    currentProfessional,
    requests,
    updateProfessional,
    takeServiceRequest,
    navigate,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<'available' | 'mine'>('available');

  if (!currentProfessional) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <p className="text-slate-600 dark:text-slate-400 mb-4">Iniciá sesión para ver los pedidos en tu zona.</p>
        <button
          type="button"
          onClick={() => navigate({ page: 'auth', mode: 'login' })}
          className="px-6 py-3 rounded-xl bg-[#2042a3] text-white font-bold text-sm"
        >
          Iniciar sesión
        </button>
      </div>
    );
  }

  const proCategories = currentProfessional.categories;
  const proZones = currentProfessional.workingZones;

  const availableOrders = useMemo(() => {
    return requests.filter((req) => {
      const alreadyTakenByMe = req.takenByIds.includes(currentProfessional.id);
      if (alreadyTakenByMe) return false;
      if (req.takenByIds.length >= 3) return false;

      const matchesCat =
        proCategories.length === 0 ||
        proCategories.some((c) => c.toLowerCase() === req.category.toLowerCase());
      const matchesZone =
        proZones.length === 0 ||
        proZones.some((z) => z.toLowerCase() === req.city.toLowerCase());

      return matchesCat && matchesZone;
    });
  }, [requests, currentProfessional.id, proCategories, proZones]);

  const myOrders = useMemo(
    () => requests.filter((req) => req.takenByIds.includes(currentProfessional.id)),
    [requests, currentProfessional.id]
  );

  const toggleAlerts = () => {
    const next = !currentProfessional.alertsEnabled;
    updateProfessional(currentProfessional.id, { alertsEnabled: next });
    showToast(
      next
        ? 'Avisos activados. Te enterarás apenas entre un pedido en tu zona.'
        : 'Avisos desactivados.',
      next ? 'success' : 'info'
    );
  };

  const rubrosText =
    proCategories.length > 0 ? proCategories.join(', ') : 'tus rubros';

  const activeList = tab === 'available' ? availableOrders : myOrders;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#2042a3] dark:text-blue-400 tracking-tight">
            Pedidos en tu zona
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2 max-w-2xl leading-relaxed">
            Personas que están buscando lo que hacés. Cada pedido lo pueden tomar hasta 3
            profesionales. Enterate apenas entra un pedido.
          </p>
        </div>

        <button
          type="button"
          onClick={toggleAlerts}
          className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold transition-colors whitespace-nowrap shrink-0 border ${
            currentProfessional.alertsEnabled
              ? 'bg-[#eef2fc] dark:bg-slate-800 border-[#2042a3] dark:border-blue-500 text-[#2042a3] dark:text-blue-400'
              : 'bg-[#2042a3] border-[#2042a3] text-white hover:bg-[#17317c]'
          }`}
        >
          {currentProfessional.alertsEnabled ? (
            <>
              <BellOff className="w-4 h-4" />
              <span>Avisos activados</span>
            </>
          ) : (
            <>
              <Bell className="w-4 h-4" />
              <span>Activar avisos</span>
            </>
          )}
        </button>
      </div>

      {/* Pestañas */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 mb-8">
        <button
          type="button"
          onClick={() => setTab('available')}
          className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors tabular-nums whitespace-nowrap ${
            tab === 'available'
              ? 'border-[#2042a3] dark:border-blue-400 text-[#2042a3] dark:text-blue-400'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Disponibles ({availableOrders.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('mine')}
          className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors tabular-nums whitespace-nowrap ${
            tab === 'mine'
              ? 'border-[#2042a3] dark:border-blue-400 text-[#2042a3] dark:text-blue-400'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Mis pedidos ({myOrders.length})
        </button>
      </div>

      {/* Contenido */}
      {activeList.length === 0 ? (
        <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-6 py-14 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#eef2fc] dark:bg-slate-800 text-[#2042a3] dark:text-blue-400 flex items-center justify-center mx-auto mb-4">
            <Inbox className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
            {tab === 'available'
              ? 'No hay pedidos disponibles en este momento'
              : 'Todavía no tomaste ningún pedido'}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto mb-6 leading-relaxed">
            {tab === 'available'
              ? `Cuando alguien pida ${rubrosText} en tu zona, te va a aparecer acá.`
              : 'Cuando tomes un pedido desde la pestaña Disponibles, lo vas a ver acá junto con el WhatsApp directo del cliente.'}
          </p>
          <button
            type="button"
            onClick={() => navigate({ page: 'dashboard' })}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#2042a3] text-white font-bold text-sm hover:bg-[#17317c] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al panel</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {activeList.map((order) => {
            const isMine = order.takenByIds.includes(currentProfessional.id);
            return (
              <article
                key={order.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-[#2042a3] dark:text-blue-400">
                    <span>{order.category}</span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300">
                      <MapPin className="w-3.5 h-3.5 text-[#2042a3] dark:text-blue-400" />
                      {order.city}
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                      ·
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                      {formatDateES(order.createdAt)}
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                      ·
                    </span>
                    <span className="text-slate-600 dark:text-slate-400 tabular-nums">
                      {order.takenByIds.length}/3 cupos tomados
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Pedido de {order.clientName}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {order.description}
                  </p>
                </div>

                <div className="shrink-0">
                  {isMine ? (
                    <a
                      href={buildWhatsappUrl(
                        order.clientPhone,
                        `Hola ${order.clientName}! Soy ${currentProfessional.firstName} de COCO-OFICIOS. Tomé tu pedido de ${order.category} en ${order.city}. ¿Cómo te puedo ayudar?`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#2042a3] text-white font-bold text-sm hover:bg-[#17317c] transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Escribir al cliente</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        takeServiceRequest(order.id, currentProfessional.id)
                      }
                      className="px-5 py-3 rounded-xl bg-[#2042a3] text-white font-bold text-sm hover:bg-[#17317c] transition-colors whitespace-nowrap"
                    >
                      Tomar pedido
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
