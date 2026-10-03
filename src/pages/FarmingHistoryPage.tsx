import React, { useState } from 'react';
import {
  History,
  Calendar,
  CheckCircle2,
  Filter,
  Download,
  Plus,
  Layers,
  Sparkles,
  Camera,
  Droplets,
  Receipt,
  FileSpreadsheet,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { useFarmData } from '../contexts/FarmDataContext';
import { FarmingHistoryItem } from '../types';

export const FarmingHistoryPage: React.FC = () => {
  const { t } = useLanguage();
  const { farmerProfile } = useAuth();
  const { farmingHistory, addHistoryItem } = useFarmData();

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [showAddLog, setShowAddLog] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<FarmingHistoryItem['category']>('Activity');

  const categories = ['All', 'Sowing', 'Fertilizer', 'Irrigation', 'Scan', 'Expense', 'Activity'];

  const filteredHistory = farmingHistory.filter((item) => {
    if (categoryFilter === 'All') return true;
    return item.category.toLowerCase().includes(categoryFilter.toLowerCase());
  });

  const handleExportText = () => {
    const lines = [
      `======================================================`,
      `KRISHIMITRA FARMING HISTORY RECORD`,
      `Farmer: ${farmerProfile.fullName}`,
      `Location: ${farmerProfile.district}, ${farmerProfile.state}`,
      `Crop: ${farmerProfile.currentCrop} (${farmerProfile.landArea} Acres)`,
      `Exported on: ${new Date().toLocaleDateString()}`,
      `======================================================\n`,
    ];

    farmingHistory.forEach((h) => {
      lines.push(`[${h.date}] [${h.category.toUpperCase()}] ${h.title}`);
      lines.push(`Details: ${h.description}\n`);
    });

    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `KrishiMitra_Farming_History_${farmerProfile.currentCrop}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addHistoryItem({
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      title,
      description: description || 'Manual field activity recorded.',
      category,
    });
    setTitle('');
    setDescription('');
    setShowAddLog(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-emerald-800 to-green-900 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-semibold text-emerald-100">
              Verifiable Agronomic Ledger • {farmerProfile.currentCrop} Season
            </span>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black">
              {t('farming_history')} (कृषि गतिविधि इतिहास)
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100 max-w-xl">
              Chronological log of all field operations, crop health scans, fertilizer applications, and irrigation events. Crucial for seed certification and organic compliance.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportText}
              className="px-3.5 py-2 rounded-2xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export Ledger</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAddLog(true)}
              className="px-4 py-2 rounded-2xl bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs font-extrabold flex items-center gap-1.5 shadow-lg transition-transform hover:scale-102"
            >
              <Plus className="w-4 h-4" />
              <span>Log Field Activity</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-3.5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs flex items-center gap-2 overflow-x-auto custom-scrollbar text-xs">
        <span className="text-stone-400 font-bold uppercase tracking-wider text-[10px] mr-1">
          Filter:
        </span>
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategoryFilter(c)}
            className={`px-3 py-1 rounded-xl font-bold whitespace-nowrap transition-colors ${
              categoryFilter === c
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-200'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Timeline List */}
      <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs">
        <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-stone-200 dark:before:bg-stone-800">
          {filteredHistory.map((item) => (
            <div key={item.id} className="relative group">
              {/* Dot */}
              <div className="absolute -left-6 top-1 w-5 h-5 rounded-full border-4 border-white dark:border-stone-900 bg-emerald-600 shadow-xs" />

              <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200 dark:border-stone-700/60 group-hover:border-emerald-400 transition-colors space-y-1 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-stone-900 dark:text-stone-100 text-sm">
                      {item.title}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-stone-200 dark:bg-stone-700 text-stone-700 dark:text-stone-300">
                      {item.category}
                    </span>
                  </div>
                  <span className="text-[11px] text-stone-400 font-semibold flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                    {item.date}
                  </span>
                </div>

                <p className="text-stone-600 dark:text-stone-300 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Manual Activity Entry Modal */}
      {showAddLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 w-full max-w-md shadow-2xl p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-3">
              <h3 className="font-extrabold text-base text-stone-900 dark:text-stone-100">
                Record Field Operation
              </h3>
              <button
                type="button"
                onClick={() => setShowAddLog(false)}
                className="text-stone-400 hover:text-stone-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateLog} className="space-y-3">
              <div>
                <label className="font-bold text-stone-600 dark:text-stone-300 block mb-1">
                  Operation Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Zinc Sulphate 33% spray done"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-stone-600 dark:text-stone-300 block mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-semibold"
                >
                  <option value="Activity">General Field Activity</option>
                  <option value="Fertilizer">Fertilizer Application</option>
                  <option value="Irrigation">Irrigation Watering</option>
                  <option value="Sowing">Sowing / Seedbed</option>
                  <option value="Scan">Pest / Disease Action</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-stone-600 dark:text-stone-300 block mb-1">
                  Details & Observations
                </label>
                <textarea
                  rows={3}
                  placeholder="Dosage, weather during application, equipment used..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddLog(false)}
                  className="px-4 py-2 rounded-xl text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md shadow-emerald-600/30"
                >
                  Add to Ledger
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
