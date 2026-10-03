import React, { useState } from 'react';
import {
  Sprout,
  Search,
  Globe,
  Bell,
  Sun,
  Moon,
  Laptop,
  CloudSun,
  Menu,
  ShieldCheck,
  User,
  LogOut,
  X,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { useFarmData } from '../contexts/FarmDataContext';
import { LanguageCode } from '../types';

interface NavbarProps {
  onOpenSearch: () => void;
  onOpenNotifications: () => void;
  onToggleSidebar: () => void;
  activeRoute: string;
  setActiveRoute: (route: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenSearch,
  onOpenNotifications,
  onToggleSidebar,
  activeRoute,
  setActiveRoute,
}) => {
  const { language, setLanguage, supportedLanguages, t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const { farmerProfile, logout, isOffline } = useAuth();
  const { unreadNotificationCount, weather } = useFarmData();

  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-stone-900/95 backdrop-blur border-b border-stone-200 dark:border-stone-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Left: Hamburger (mobile) + Brand Logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="p-2 -ml-2 rounded-xl text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 md:hidden"
            aria-label="Toggle navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setActiveRoute('dashboard')}
            className="flex items-center gap-2.5 text-left focus:outline-none group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-green-700 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <Sprout className="w-6 h-6" />
            </div>
            <div className="hidden sm:block">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl tracking-tight text-emerald-900 dark:text-emerald-400">
                  {t('app_name')}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-semibold uppercase tracking-wider">
                  AI
                </span>
              </div>
              <p className="text-xs text-stone-500 dark:text-stone-400 truncate max-w-[200px] md:max-w-xs">
                {t('tagline')}
              </p>
            </div>
          </button>
        </div>

        {/* Center: Global Search bar */}
        <div className="flex-1 max-w-md hidden md:block">
          <button
            type="button"
            onClick={onOpenSearch}
            className="w-full flex items-center justify-between px-4 py-2 rounded-xl bg-stone-100 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 text-stone-500 dark:text-stone-400 text-sm hover:border-emerald-500 hover:bg-stone-50 dark:hover:bg-stone-800 transition-all shadow-xs"
          >
            <span className="flex items-center gap-2.5 truncate">
              <Search className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="truncate">Search crops, schemes, weather, reports...</span>
            </span>
            <kbd className="hidden lg:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded text-stone-500 dark:text-stone-400 shadow-xs">
              Ctrl+K
            </kbd>
          </button>
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-2">
          {/* Mobile search button */}
          <button
            type="button"
            onClick={onOpenSearch}
            className="p-2 rounded-xl text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 md:hidden"
            aria-label="Open search"
          >
            <Search className="w-5 h-5" />
          </button>

          {/* Quick Weather Capsule */}
          <button
            type="button"
            onClick={() => setActiveRoute('weather')}
            className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-300 text-xs font-medium hover:bg-emerald-100 transition-colors"
          >
            <CloudSun className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>{weather.currentTemp}°C</span>
            <span className="text-emerald-600/70 dark:text-emerald-400/70 border-l border-emerald-200 dark:border-emerald-800 pl-2">
              {farmerProfile.district}
            </span>
          </button>

          {/* Language Selector Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowLangMenu(!showLangMenu);
                setShowThemeMenu(false);
                setShowProfileMenu(false);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-semibold transition-colors border border-stone-200 dark:border-stone-700"
              title="Change Language"
            >
              <Globe className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>
                {supportedLanguages.find((l) => l.code === language)?.nativeName || 'हिन्दी'}
              </span>
            </button>

            {showLangMenu && (
              <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-stone-900 shadow-xl border border-stone-200 dark:border-stone-800 py-2 z-50 max-h-80 overflow-y-auto">
                <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-400 border-b border-stone-100 dark:border-stone-800">
                  Select Language (भाषा चुनें)
                </div>
                {supportedLanguages.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => {
                      setLanguage(l.code);
                      setShowLangMenu(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-xs flex items-center justify-between hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors ${
                      language === l.code
                        ? 'font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/30'
                        : 'text-stone-700 dark:text-stone-300'
                    }`}
                  >
                    <span>{l.nativeName}</span>
                    <span className="text-[11px] text-stone-400">{l.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Theme Selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowThemeMenu(!showThemeMenu);
                setShowLangMenu(false);
                setShowProfileMenu(false);
              }}
              className="p-2 rounded-xl text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 border border-stone-200 dark:border-stone-700 transition-colors"
              title="Change Theme"
              aria-label="Theme mode"
            >
              {theme === 'dark' ? (
                <Moon className="w-4 h-4 text-amber-400" />
              ) : theme === 'system' ? (
                <Laptop className="w-4 h-4 text-emerald-500" />
              ) : (
                <Sun className="w-4 h-4 text-amber-500" />
              )}
            </button>

            {showThemeMenu && (
              <div className="absolute right-0 mt-2 w-36 rounded-2xl bg-white dark:bg-stone-900 shadow-xl border border-stone-200 dark:border-stone-800 py-1.5 z-50">
                <button
                  type="button"
                  onClick={() => {
                    setTheme('light');
                    setShowThemeMenu(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 hover:bg-stone-100 dark:hover:bg-stone-800 ${
                    theme === 'light' ? 'font-bold text-emerald-600' : 'text-stone-700 dark:text-stone-300'
                  }`}
                >
                  <Sun className="w-4 h-4 text-amber-500" /> Light
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTheme('dark');
                    setShowThemeMenu(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 hover:bg-stone-100 dark:hover:bg-stone-800 ${
                    theme === 'dark' ? 'font-bold text-emerald-600' : 'text-stone-700 dark:text-stone-300'
                  }`}
                >
                  <Moon className="w-4 h-4 text-amber-400" /> Dark
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTheme('system');
                    setShowThemeMenu(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 hover:bg-stone-100 dark:hover:bg-stone-800 ${
                    theme === 'system' ? 'font-bold text-emerald-600' : 'text-stone-700 dark:text-stone-300'
                  }`}
                >
                  <Laptop className="w-4 h-4 text-stone-500" /> System
                </button>
              </div>
            )}
          </div>

          {/* Notifications Bell */}
          <button
            type="button"
            onClick={onOpenNotifications}
            className="relative p-2 rounded-xl text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 border border-stone-200 dark:border-stone-700 transition-colors"
            title="Notifications"
            aria-label="View notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center animate-pulse shadow-xs">
                {unreadNotificationCount}
              </span>
            )}
          </button>

          {/* Profile Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowProfileMenu(!showProfileMenu);
                setShowLangMenu(false);
                setShowThemeMenu(false);
              }}
              className="flex items-center gap-2 p-1.5 sm:px-2.5 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 border border-stone-200 dark:border-stone-700 transition-colors"
            >
              <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                {farmerProfile.fullName.charAt(0)}
              </div>
              <span className="hidden md:inline-block text-xs font-semibold text-stone-800 dark:text-stone-200 max-w-[100px] truncate text-left">
                {farmerProfile.fullName.split(' ')[0]}
              </span>
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white dark:bg-stone-900 shadow-xl border border-stone-200 dark:border-stone-800 p-2 z-50">
                <div className="px-3 py-2 border-b border-stone-100 dark:border-stone-800">
                  <p className="text-xs font-bold text-stone-900 dark:text-stone-100 truncate">
                    {farmerProfile.fullName}
                  </p>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
                    {farmerProfile.village}, {farmerProfile.district}
                  </p>
                  <div className="mt-1 flex items-center gap-1.5 text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{farmerProfile.currentCrop} ({farmerProfile.landArea} Acres)</span>
                  </div>
                </div>

                <div className="py-1">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveRoute('profile');
                      setShowProfileMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs flex items-center gap-2 rounded-xl text-stone-700 dark:text-stone-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                  >
                    <User className="w-4 h-4 text-emerald-600" />
                    <span>Farmer Profile & Farm Settings</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setShowProfileMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs flex items-center gap-2 rounded-xl text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout (खाता बदलें)</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
