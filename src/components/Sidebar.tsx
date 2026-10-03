import React from 'react';
import {
  LayoutDashboard,
  BrainCircuit,
  Camera,
  MessageSquareText,
  Compass,
  CloudSun,
  TrendingUp,
  Droplets,
  BookOpen,
  Building2,
  Receipt,
  Calendar,
  FileText,
  History,
  Users,
  LifeBuoy,
  Settings,
  Sparkles,
  WifiOff,
  AlertTriangle,
  X,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { useFarmData } from '../contexts/FarmDataContext';

interface SidebarProps {
  activeRoute: string;
  setActiveRoute: (route: string) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeRoute,
  setActiveRoute,
  isOpenMobile,
  onCloseMobile,
}) => {
  const { t } = useLanguage();
  const { isOffline, farmerProfile } = useAuth();
  const { emergencyAlert, actionPlans } = useFarmData();

  const navItems = [
    { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard },
    {
      id: 'action-plan',
      label: t('ai_action_plan'),
      icon: BrainCircuit,
      badge: `${actionPlans.filter((a) => !a.completed).length} Tasks`,
    },
    { id: 'scan-crop', label: t('scan_crop'), icon: Camera, highlight: true },
    { id: 'ai-chat', label: t('ai_chat'), icon: MessageSquareText },
    { id: 'crop-planner', label: t('crop_planner'), icon: Compass },
    { id: 'weather', label: t('weather'), icon: CloudSun },
    { id: 'market-prices', label: t('market_prices'), icon: TrendingUp },
    { id: 'water-planner', label: t('water_planner'), icon: Droplets },
    { id: 'know-crops', label: t('know_crops'), icon: BookOpen },
    { id: 'government-schemes', label: t('gov_schemes'), icon: Building2 },
    { id: 'expense-tracker', label: t('expense_tracker'), icon: Receipt },
    { id: 'crop-calendar', label: t('crop_calendar'), icon: Calendar },
    { id: 'reports', label: t('reports'), icon: FileText },
    { id: 'history', label: t('history'), icon: History },
    { id: 'family-mode', label: t('family_mode'), icon: Users },
    { id: 'expert-help', label: t('expert_help'), icon: LifeBuoy },
    { id: 'profile', label: t('profile'), icon: Settings },
  ];

  const handleSelect = (id: string) => {
    setActiveRoute(id);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-stone-900/60 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed md:sticky top-0 md:top-16 z-40 h-full md:h-[calc(100vh-4rem)] w-64 bg-white dark:bg-stone-900 border-r border-stone-200 dark:border-stone-800 flex flex-col justify-between transition-transform duration-300 ease-in-out shrink-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Top bar on mobile */}
        <div className="p-4 border-b border-stone-100 dark:border-stone-800 flex items-center justify-between md:hidden">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-emerald-800 dark:text-emerald-400">
              {t('app_name')}
            </span>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Nav Links */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5 custom-scrollbar">
          {emergencyAlert?.active && (
            <button
              type="button"
              onClick={() => handleSelect('weather')}
              className="w-full mb-2 p-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 flex items-center gap-2 text-left text-red-800 dark:text-red-300 animate-pulse text-xs font-semibold"
            >
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
              <div className="truncate">
                <span className="block font-bold">Weather Warning</span>
                <span className="text-[10px] text-red-600 dark:text-red-400 truncate block">
                  {emergencyAlert.type} alert issued
                </span>
              </div>
            </button>
          )}

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all group ${
                  isActive
                    ? 'bg-emerald-700 text-white shadow-md shadow-emerald-700/20'
                    : item.highlight
                    ? 'text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 border border-emerald-200 dark:border-emerald-800/60'
                    : 'text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800/80 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                <div className="flex items-center gap-3 truncate">
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${
                      isActive
                        ? 'text-white'
                        : item.highlight
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-stone-500 dark:text-stone-400'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </div>

                {item.badge && (
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${
                      isActive
                        ? 'bg-emerald-800 text-white'
                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Footer Status & Sync info */}
        <div className="p-3 border-t border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/40">
          <div className="flex items-center justify-between text-[11px] text-stone-500 dark:text-stone-400">
            <div className="flex items-center gap-1.5">
              {isOffline ? (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-amber-500" />
                  <span className="text-amber-600 font-medium">Offline Mode</span>
                </>
              ) : (
                <>
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-emerald-700 dark:text-emerald-400 font-medium">Cloud Synced</span>
                </>
              )}
            </div>
            <span className="font-mono text-[10px]">v2.4</span>
          </div>
          <div className="mt-1 text-[11px] font-medium text-stone-600 dark:text-stone-300 truncate">
            {farmerProfile.currentCrop} • {farmerProfile.landArea} Ac
          </div>
        </div>
      </aside>
    </>
  );
};
