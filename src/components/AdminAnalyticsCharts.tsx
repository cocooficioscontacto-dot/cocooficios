import { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { formatARS, getProRatingStats, isPremiumVerified } from '../utils/format';

const SUB_COLORS: Record<string, string> = {
  'Al día': '#16a34a',
  'Mes gratis activo': '#2042a3',
  Pendiente: '#d97706',
  Pausada: '#dc2626',
};

const VIS_COLORS = ['#16a34a', '#64748b'];

export function AdminAnalyticsCharts() {
  const {
    professionals,
    categories,
    cities,
    requests,
    subscriptionConfig,
    darkMode,
  } = useApp();

  const stats = useMemo(() => {
    const total = professionals.length;
    const visible = professionals.filter((p) => p.visible).length;
    const hidden = total - visible;
    const payingCount = professionals.filter((p) => p.subscriptionStatus === 'Al día').length;
    const estimatedMonthlyIncome = payingCount * subscriptionConfig.monthlyPrice;
    const totalReviews = professionals.reduce((acc, p) => acc + getProRatingStats(p).count, 0);
    const totalRatingSum = professionals.reduce((acc, p) => {
      const s = getProRatingStats(p);
      return acc + s.avg * s.count;
    }, 0);
    const avgRating = totalReviews > 0 ? totalRatingSum / totalReviews : 0;
    const verifiedCount = professionals.filter((p) => isPremiumVerified(p)).length;

    return {
      total,
      visible,
      hidden,
      payingCount,
      estimatedMonthlyIncome,
      reviewsCount: totalReviews,
      avgRating,
      requestsCount: requests.length,
      verifiedCount,
    };
  }, [professionals, requests, subscriptionConfig.monthlyPrice]);

  const subscriptionData = useMemo(() => {
    const counts: Record<string, number> = {
      'Al día': 0,
      'Mes gratis activo': 0,
      Pendiente: 0,
      Pausada: 0,
    };
    professionals.forEach((p) => {
      counts[p.subscriptionStatus] = (counts[p.subscriptionStatus] || 0) + 1;
    });
    return Object.entries(counts)
      .filter(([, value]) => value > 0)
      .map(([name, value]) => ({ name, value }));
  }, [professionals]);

  const visibilityData = useMemo(
    () => [
      { name: 'Visibles', value: stats.visible },
      { name: 'Invisibles', value: stats.hidden },
    ],
    [stats.visible, stats.hidden]
  );

  const categoryData = useMemo(() => {
    const counts: Record<string, number> = {};
    categories.forEach((c) => {
      counts[c.name] = 0;
    });
    professionals.forEach((p) => {
      p.categories.forEach((cat) => {
        counts[cat] = (counts[cat] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .map(([name, count]) => ({
        name: name.length > 20 ? `${name.slice(0, 18)}…` : name,
        fullName: name,
        profesionales: count,
      }))
      .sort((a, b) => b.profesionales - a.profesionales)
      .slice(0, 8);
  }, [categories, professionals]);

  const cityData = useMemo(() => {
    const counts: Record<string, number> = {};
    cities.forEach((c) => {
      counts[c.name] = 0;
    });
    professionals.forEach((p) => {
      const zones = p.workingZones.length > 0 ? p.workingZones : p.baseCity ? [p.baseCity] : [];
      zones.forEach((z) => {
        counts[z] = (counts[z] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, profesionales: count }))
      .sort((a, b) => b.profesionales - a.profesionales);
  }, [cities, professionals]);

  const axisColor = darkMode ? '#94a3b8' : '#475569';
  const gridColor = darkMode ? '#1e293b' : '#e2e8f0';
  const tooltipStyle = {
    backgroundColor: darkMode ? '#0f172a' : '#ffffff',
    borderColor: darkMode ? '#334155' : '#e2e8f0',
    borderRadius: '10px',
    color: darkMode ? '#f1f5f9' : '#0f172a',
    fontSize: '12px',
  };

  return (
    <div className="space-y-6">
      {/* KPIs principales */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Profesionales registrados
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
            {stats.total}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {stats.visible} visibles · {stats.hidden} ocultos
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Ingreso mensual estimado
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#2042a3] dark:text-blue-400 mt-1 tabular-nums">
            {formatARS(stats.estimatedMonthlyIncome)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {stats.payingCount} con cuota &ldquo;Al día&rdquo;
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Reseñas y reputación
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
            {stats.reviewsCount > 0 ? stats.avgRating.toFixed(1) : '—'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {stats.reviewsCount} reseñas · {stats.verifiedCount} verificados
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Cobertura y pedidos
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
            {cities.length}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {categories.length} categorías · {stats.requestsCount} pedidos
          </p>
        </div>
      </div>

      {/* Gráficos fila 1: Suscripciones & Visibilidad */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mb-1">
            Profesionales por estado de suscripción
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Distribución actual entre mes gratis, pagos al día, pendientes y pausados.
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={subscriptionData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={86}
                  paddingAngle={3}
                >
                  {subscriptionData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={SUB_COLORS[entry.name] || '#64748b'}
                    />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px', color: axisColor }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mb-1">
            Visibilidad en búsquedas públicas
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Relación entre perfiles activos (visibles) e inactivos (invisibles).
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={visibilityData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={86}
                  paddingAngle={3}
                >
                  {visibilityData.map((entry, idx) => (
                    <Cell key={entry.name} fill={VIS_COLORS[idx % VIS_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px', color: axisColor }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Gráficos fila 2: Profesionales por categoría & por ciudad */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mb-1">
            Profesionales por categoría
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Cantidad de profesionales registrados en los principales oficios.
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryData}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={{ stroke: gridColor }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={125}
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={{ stroke: gridColor }}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar
                  dataKey="profesionales"
                  name="Profesionales"
                  fill={darkMode ? '#60a5fa' : '#2042a3'}
                  radius={[0, 6, 6, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mb-1">
            Cobertura por ciudad / zona
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Incluye todas las zonas adicionales donde cada profesional trabaja.
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={cityData}
                margin={{ top: 8, right: 16, left: 0, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: axisColor, fontSize: 11 }}
                  angle={-20}
                  textAnchor="end"
                  height={50}
                  axisLine={{ stroke: gridColor }}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={{ stroke: gridColor }}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar
                  dataKey="profesionales"
                  name="Profesionales"
                  fill="#16a34a"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
