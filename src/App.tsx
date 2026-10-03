import React, { useState, useEffect } from 'react';
import { Mic, Sparkles } from 'lucide-react';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import { FarmDataProvider, useFarmData } from './contexts/FarmDataContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AuthPage } from './pages/AuthPage';

import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { BottomNav } from './components/BottomNav';
import { NotificationDrawer } from './components/NotificationDrawer';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { VoiceCompanionModal } from './components/VoiceCompanionModal';
import { ActionPlanModal } from './components/ActionPlanModal';

// Pages
import { DashboardPage } from './pages/DashboardPage';
import { ActionPlanPage } from './pages/ActionPlanPage';
import { ScanCropPage } from './pages/ScanCropPage';
import { AIChatPage } from './pages/AIChatPage';
import { CropPlannerPage } from './pages/CropPlannerPage';
import { WeatherPage } from './pages/WeatherPage';
import { MarketPricesPage } from './pages/MarketPricesPage';
import { WaterPlannerPage } from './pages/WaterPlannerPage';
import { KnowCropsPage } from './pages/KnowCropsPage';
import { GovernmentSchemesPage } from './pages/GovernmentSchemesPage';
import { ExpenseTrackerPage } from './pages/ExpenseTrackerPage';
import { CropCalendarPage } from './pages/CropCalendarPage';
import { ReportsPage } from './pages/ReportsPage';
import { FarmingHistoryPage } from './pages/FarmingHistoryPage';
import { FamilyModePage } from './pages/FamilyModePage';
import { ExpertHelpPage } from './pages/ExpertHelpPage';
import { ProfileSettingsPage } from './pages/ProfileSettingsPage';

const MainAppLayout: React.FC = () => {
  const { isAuthenticated, authInitialized } = useAuth();
  const { t } = useLanguage();
  const {
    selectedActionDetail,
    setSelectedActionDetail,
    toggleActionCompleted, } = useFarmData();

  const [activeRoute, setActiveRoute] = useState<string>('dashboard');
  const [isSidebarOpenMobile, setIsSidebarOpenMobile] = useState<boolean>(false);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState<boolean>(false);
  const [isVoiceOpen, setIsVoiceOpen] = useState<boolean>(false);

  // Global keyboard shortcut Ctrl+K for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!authInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50 dark:bg-stone-950">
        <p className="text-emerald-700 dark:text-emerald-400">
          Loading KrishiMitra...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthPage />;
  }

  const renderActivePage = () => {
    switch (activeRoute) {
      case 'dashboard':
        return <DashboardPage onNavigate={setActiveRoute} />;
      case 'action-plan':
        return <ActionPlanPage />;
      case 'scan-crop':
        return <ScanCropPage />;
      case 'ai-chat':
        return <AIChatPage />;
      case 'crop-planner':
        return <CropPlannerPage />;
      case 'weather':
        return <WeatherPage />;
      case 'market-prices':
        return <MarketPricesPage />;
      case 'water-planner':
        return <WaterPlannerPage />;
      case 'know-crops':
        return <KnowCropsPage />;
      case 'government-schemes':
        return <GovernmentSchemesPage />;
      case 'expense-tracker':
        return <ExpenseTrackerPage />;
      case 'crop-calendar':
        return <CropCalendarPage />;
      case 'reports':
        return <ReportsPage />;
      case 'history':
        return <FarmingHistoryPage />;
      case 'family-mode':
        return <FamilyModePage />;
      case 'expert-help':
        return <ExpertHelpPage />;
      case 'profile':
        return <ProfileSettingsPage />;
      default:
        return <DashboardPage onNavigate={setActiveRoute} />;
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100 flex flex-col font-sans selection:bg-emerald-200 selection:text-emerald-950 transition-colors">
      {/* Top Navbar */}
      <Navbar
        activeRoute={activeRoute}
        setActiveRoute={setActiveRoute}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
        onToggleSidebar={() => setIsSidebarOpenMobile((prev) => !prev)}
      />

      {/* Main Content Area with Sidebar */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Persistent Desktop Sidebar / Drawer for Mobile */}
        <Sidebar
          activeRoute={activeRoute}
          setActiveRoute={setActiveRoute}
          isOpenMobile={isSidebarOpenMobile}
          onCloseMobile={() => setIsSidebarOpenMobile(false)}
        />

        {/* Page Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 md:pb-12 overflow-x-hidden min-w-0">
          {renderActivePage()}
        </main>
      </div>

      {/* Bottom Navigation for Mobile */}
      <BottomNav activeRoute={activeRoute} setActiveRoute={setActiveRoute} />

      {/* Floating 1-Touch Voice Companion Button */}
      <div className="fixed bottom-20 md:bottom-8 right-4 md:right-8 z-30">
        <button
          type="button"
          onClick={() => setIsVoiceOpen(true)}
          className="group flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-emerald-600 via-green-600 to-emerald-700 hover:from-emerald-500 hover:to-green-600 text-white font-extrabold text-xs shadow-xl shadow-emerald-600/30 hover:scale-105 active:scale-95 transition-all ring-4 ring-white/80 dark:ring-stone-900/80"
          aria-label="Ask KrishiMitra Voice Companion"
        >
          <div className="relative">
            <Mic className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400" />
          </div>
          <span className="hidden sm:inline">बोलकर पूछें / Ask Voice</span>
        </button>
      </div>

      {/* Modals and Drawers */}
      <VoiceCompanionModal
      />

      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onNavigate={setActiveRoute}
      />

      <NotificationDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        onNavigate={setActiveRoute}
      />

      <ActionPlanModal
        task={selectedActionDetail}
        onClose={() => setSelectedActionDetail(null)}
        onToggleComplete={toggleActionCompleted}
      />
    </div>
  );
};

const AuthGate: React.FC = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading KrishiMitra...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthPage />;
  }

  return (
    <FarmDataProvider>
      <MainAppLayout />
    </FarmDataProvider>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <AuthGate />
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export { App };