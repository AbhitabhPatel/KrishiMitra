import React, { useState } from 'react';
import {
  X,
  Bell,
  CheckCheck,
  CloudSun,
  Sparkles,
  AlertTriangle,
  Calendar,
  Building2,
  TrendingUp,
} from 'lucide-react';
import { useFarmData } from '../contexts/FarmDataContext';
import { AppNotification } from '../types';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (route: string) => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  isOpen,
  onClose,
  onNavigate,
}) => {
  const { notifications, unreadNotificationCount, markAsRead, markAllRead } = useFarmData();
  const [activeFilter, setActiveFilter] = useState<string>('All');

  if (!isOpen) return null;

  const categories = [
    'All',
    'AI Advice',
    'Weather',
    'Emergency Alerts',
    'Crop Calendar',
    'Market Prices',
    'Government Schemes',
  ];

  const filtered =
    activeFilter === 'All'
      ? notifications
      : notifications.filter((n) => n.type === activeFilter);

  const getIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'Weather':
        return <CloudSun className="w-4 h-4 text-sky-500" />;
      case 'AI Advice':
        return <Sparkles className="w-4 h-4 text-emerald-500" />;
      case 'Emergency Alerts':
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'Crop Calendar':
        return <Calendar className="w-4 h-4 text-amber-500" />;
      case 'Market Prices':
        return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'Government Schemes':
        return <Building2 className="w-4 h-4 text-purple-500" />;
      default:
        return <Bell className="w-4 h-4 text-stone-500" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-stone-900/50 backdrop-blur-xs">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white dark:bg-stone-900 border-l border-stone-200 dark:border-stone-800 shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-stone-100 dark:border-stone-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-emerald-600" />
              <h2 className="font-extrabold text-base text-stone-900 dark:text-stone-100">
                Notifications
              </h2>
              {unreadNotificationCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold">
                  {unreadNotificationCount} New
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {unreadNotificationCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1"
                >
                  <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="px-4 py-2.5 border-b border-stone-100 dark:border-stone-800 flex gap-1.5 overflow-x-auto custom-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveFilter(cat)}
                className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeFilter === cat
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Notifications List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2.5 custom-scrollbar">
            {filtered.length === 0 ? (
              <div className="text-center py-12 text-stone-400">
                <Bell className="w-10 h-10 mx-auto mb-2 opacity-40" />
                <p className="text-xs font-medium">No notifications in this category</p>
              </div>
            ) : (
              filtered.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    markAsRead(item.id);
                    if (item.link) {
                      onNavigate(item.link);
                      onClose();
                    }
                  }}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    item.read
                      ? 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:border-emerald-300'
                      : 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/80 shadow-xs'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-white dark:bg-stone-800 shadow-xs border border-stone-100 dark:border-stone-700 shrink-0 mt-0.5">
                      {getIcon(item.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">
                          {item.type}
                        </span>
                        <span className="text-[10px] text-stone-400 shrink-0">{item.date}</span>
                      </div>
                      <h4 className="text-xs font-bold text-stone-900 dark:text-stone-100 mt-0.5">
                        {item.title}
                      </h4>
                      <p className="text-xs text-stone-600 dark:text-stone-300 mt-1 line-clamp-2 leading-relaxed">
                        {item.message}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
