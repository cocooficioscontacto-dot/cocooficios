/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { LegalModals } from './components/LegalModals';
import { ToastContainer } from './components/ToastContainer';
import { HomeView } from './components/HomeView';
import { AboutView } from './components/AboutView';
import { AuthView } from './components/AuthView';
import { OnboardingWizard } from './components/OnboardingWizard';
import { PublicProfileView } from './components/PublicProfileView';
import { DashboardView } from './components/DashboardView';
import { OrdersView } from './components/OrdersView';
import { AdminView } from './components/AdminView';

function AppShell() {
  const { route, isQuotaExceeded } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 transition-colors">
      <Header />
      {isQuotaExceeded && (
        <div
          role="status"
          className="bg-amber-50 dark:bg-amber-950/50 border-b border-amber-200 dark:border-amber-800/70 px-4 py-2.5 text-center text-xs sm:text-sm text-amber-900 dark:text-amber-200 font-medium"
        >
          Tus datos siguen seguros en la nube. Se alcanzó el límite diario gratuito de lecturas de la base de datos, por eso se muestran datos temporales hasta que se reinicie el cupo (medianoche hora del Pacífico).
        </div>
      )}
      <main className="flex-1">
        {route.page === 'home' && <HomeView />}
        {route.page === 'about' && <AboutView />}
        {route.page === 'auth' && <AuthView initialMode={route.mode} />}
        {route.page === 'onboarding' && <OnboardingWizard initialStep={route.step} />}
        {route.page === 'profile' && (
          <PublicProfileView professionalId={route.professionalId} />
        )}
        {route.page === 'dashboard' && <DashboardView />}
        {route.page === 'orders' && <OrdersView />}
        {route.page === 'admin' && <AdminView />}
      </main>
      <Footer />
      <LegalModals />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
