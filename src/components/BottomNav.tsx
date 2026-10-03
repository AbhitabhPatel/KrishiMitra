import React from 'react';
import {
  LayoutDashboard,
  MessageSquareText,
  Camera,
  History,
  User,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface BottomNavProps {
  activeRoute: string;
  setActiveRoute: (route: string) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeRoute,
  setActiveRoute,
}) => {
  const { t } = useLanguage();

  return (
    <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-stone-900/95 backdrop-blur border-t border-stone-200 dark:border-stone-800 md:hidden px-2 py-1.5 shadow-lg">
      <div className="flex items-center justify-around">
        {/* 1. Dashboard */}
        <button
          type="button"
          onClick={() => setActiveRoute('dashboard')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl text-[10px] font-semibold transition-colors ${
            activeRoute === 'dashboard'
              ? 'text-emerald-700 dark:text-emerald-400'
              : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
          }`}
        >
          <LayoutDashboard className="w-5 h-5 mb-0.5" />
          <span>{t('dashboard')}</span>
        </button>

        {/* 2. AI Assistant */}
        <button
          type="button"
          onClick={() => setActiveRoute('ai-chat')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl text-[10px] font-semibold transition-colors ${
            activeRoute === 'ai-chat'
              ? 'text-emerald-700 dark:text-emerald-400'
              : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
          }`}
        >
          <MessageSquareText className="w-5 h-5 mb-0.5" />
          <span>AI Assistant</span>
        </button>

        {/* 3. Center Prominent Scan Crop Button */}
        <button
          type="button"
          onClick={() => setActiveRoute('scan-crop')}
          className="relative -top-5 flex flex-col items-center group"
          aria-label="Scan your crop"
        >
          <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-emerald-600 to-green-500 text-white flex items-center justify-center shadow-lg shadow-emerald-600/30 ring-4 ring-white dark:ring-stone-900 group-hover:scale-105 group-active:scale-95 transition-all">
            <Camera className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-extrabold text-emerald-800 dark:text-emerald-400 mt-0.5">
            {t('scan_crop')}
          </span>
        </button>

        {/* 4. History */}
        <button
          type="button"
          onClick={() => setActiveRoute('history')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl text-[10px] font-semibold transition-colors ${
            activeRoute === 'history'
              ? 'text-emerald-700 dark:text-emerald-400'
              : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
          }`}
        >
          <History className="w-5 h-5 mb-0.5" />
          <span>{t('history')}</span>
        </button>

        {/* 5. Profile */}
        <button
          type="button"
          onClick={() => setActiveRoute('profile')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl text-[10px] font-semibold transition-colors ${
            activeRoute === 'profile'
              ? 'text-emerald-700 dark:text-emerald-400'
              : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
          }`}
        >
          <User className="w-5 h-5 mb-0.5" />
          <span>{t('profile')}</span>
        </button>
      </div>
    </nav>
  );
};
