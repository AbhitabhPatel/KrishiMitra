import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  X,
  ArrowRight,
  Sparkles,
  BookOpen,
  Building2,
  TrendingUp,
  Compass,
} from 'lucide-react';
import { CROPS_KNOWLEDGE_BASE, GOVERNMENT_SCHEMES, MANDI_PRICES } from '../constants/cropsData';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (route: string) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        // toggle handled by parent or opened
      }
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const APP_SECTIONS = [
    { name: 'Dashboard', route: 'dashboard', category: 'Feature', description: 'Overview of crops, alerts, and farm stats' },
    { name: 'AI Action Plan', route: 'action-plan', category: 'Feature', description: 'Daily personalized farming tasks & recommendations' },
    { name: 'Scan Your Crop', route: 'scan-crop', category: 'Feature', description: 'Instant AI disease, pest & health diagnosis' },
    { name: 'AI Farm Chat', route: 'ai-chat', category: 'Feature', description: 'Chat with KrishiMitra agronomy AI assistant' },
    { name: 'Crop Planner', route: 'crop-planner', category: 'Feature', description: 'Plan profitable crops for your land & budget' },
    { name: 'Weather Forecast', route: 'weather', category: 'Feature', description: '7-day rain prediction and field operation suitability' },
    { name: 'Market Mandi Prices', route: 'market-prices', category: 'Feature', description: 'Live APMC mandi rates and MSP comparisons' },
    { name: 'Smart Water Planner', route: 'water-planner', category: 'Feature', description: 'Irrigation countdown & soil moisture optimization' },
    { name: 'Know Your Crops', route: 'know-crops', category: 'Feature', description: 'Encyclopedia of Indian crops, sowing to harvest' },
    { name: 'Government Schemes', route: 'government-schemes', category: 'Feature', description: 'Subsidies, PM-KISAN, PMFBY, KCC & loans' },
    { name: 'Expense Tracker', route: 'expense-tracker', category: 'Feature', description: 'Track fertilizer, seed, diesel costs & profit' },
    { name: 'Crop Calendar', route: 'crop-calendar', category: 'Feature', description: 'Stage-by-stage schedule with SMS reminders' },
    { name: 'Farm Reports', route: 'reports', category: 'Feature', description: 'Export health, expense and activity PDF reports' },
    { name: 'Farming History', route: 'history', category: 'Feature', description: 'Historical log of all operations and harvests' },
    { name: 'Family Mode', route: 'family-mode', category: 'Feature', description: 'Add family members or farm hands with permissions' },
    { name: 'Kisan Call Center & Help', route: 'expert-help', category: 'Feature', description: '1800-180-1551 helpline and expert support' },
  ];

  const results = useMemo(() => {
    if (!query.trim()) {
      return { features: APP_SECTIONS.slice(0, 6), crops: [], schemes: [], mandi: [] };
    }
    const q = query.toLowerCase();

    const features = APP_SECTIONS.filter(
      (s) => s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)
    );

    const crops = CROPS_KNOWLEDGE_BASE.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.hindiName.includes(q) ||
        c.category.toLowerCase().includes(q)
    ).slice(0, 4);

    const schemes = GOVERNMENT_SCHEMES.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.shortName.toLowerCase().includes(q) ||
        s.benefits.toLowerCase().includes(q)
    ).slice(0, 4);

    const mandi = MANDI_PRICES.filter(
      (m) =>
        m.commodity.toLowerCase().includes(q) ||
        m.mandi.toLowerCase().includes(q) ||
        m.state.toLowerCase().includes(q)
    ).slice(0, 4);

    return { features, crops, schemes, mandi };
  }, [query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-20 px-4 bg-stone-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        {/* Search Input Bar */}
        <div className="p-4 border-b border-stone-200 dark:border-stone-800 flex items-center gap-3 bg-stone-50/50 dark:bg-stone-950/30">
          <Search className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search features, crops, schemes, mandi prices..."
            autoFocus
            className="flex-1 bg-transparent text-sm text-stone-900 dark:text-stone-100 placeholder-stone-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 rounded-lg text-stone-400 hover:text-stone-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono bg-stone-200 dark:bg-stone-800 rounded text-stone-600 dark:text-stone-300">
            ESC
          </kbd>
        </div>

        {/* Results Container */}
        <div className="p-4 overflow-y-auto space-y-4 custom-scrollbar text-xs">
          {/* Features */}
          {results.features.length > 0 && (
            <div>
              <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block mb-2 px-2">
                KrishiMitra Features
              </span>
              <div className="space-y-1">
                {results.features.map((item, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      onNavigate(item.route);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-left transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                        <Compass className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-bold text-stone-900 dark:text-stone-100 group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                          {item.name}
                        </p>
                        <p className="text-stone-500 dark:text-stone-400 text-[11px]">
                          {item.description}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-stone-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Crops Knowledge Base */}
          {results.crops.length > 0 && (
            <div>
              <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block mb-2 px-2">
                Crop Knowledge Base
              </span>
              <div className="space-y-1">
                {results.crops.map((crop) => (
                  <button
                    key={crop.id}
                    type="button"
                    onClick={() => {
                      onNavigate('know-crops');
                      onClose();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-left transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-1.5 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                        <BookOpen className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-bold text-stone-900 dark:text-stone-100">
                          {crop.name} ({crop.hindiName})
                        </p>
                        <p className="text-stone-500 dark:text-stone-400 text-[11px]">
                          {crop.category} • {crop.durationDays} Days • Avg Yield: {crop.averageYieldPerAcre}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] text-emerald-600 font-semibold">View Guide</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Government Schemes */}
          {results.schemes.length > 0 && (
            <div>
              <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block mb-2 px-2">
                Government Schemes & Subsidies
              </span>
              <div className="space-y-1">
                {results.schemes.map((sch) => (
                  <button
                    key={sch.id}
                    type="button"
                    onClick={() => {
                      onNavigate('government-schemes');
                      onClose();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-left transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-1.5 rounded-lg bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-bold text-stone-900 dark:text-stone-100">
                          {sch.name} ({sch.shortName})
                        </p>
                        <p className="text-stone-500 dark:text-stone-400 text-[11px] line-clamp-1">
                          {sch.benefits}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] text-purple-600 font-semibold">Check Eligibility</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Mandi Prices */}
          {results.mandi.length > 0 && (
            <div>
              <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block mb-2 px-2">
                Mandi Rates
              </span>
              <div className="space-y-1">
                {results.mandi.map((m, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      onNavigate('market-prices');
                      onClose();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-left transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-1.5 rounded-lg bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-300">
                        <TrendingUp className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-bold text-stone-900 dark:text-stone-100">
                          {m.commodity} — {m.mandi}, {m.district}
                        </p>
                        <p className="text-stone-500 dark:text-stone-400 text-[11px]">
                          Modal: ₹{m.modalPrice}/Qtl • MSP: ₹{m.msp}/Qtl
                        </p>
                      </div>
                    </div>
                    <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                      ₹{m.modalPrice}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
