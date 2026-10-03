import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Search,
  Calendar,
  Layers,
  Droplets,
  ShieldAlert,
  Sparkles,
  ArrowRight,
  Info,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { fetchCrops } from '../services/api';
import { CropRecord } from '../services/api';

export const KnowCropsPage: React.FC = () => {
  const { t } = useLanguage();

  const [crops, setCrops] = useState<CropRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCrops()
      .then((data) => {
        setCrops(data as CropRecord[]);
      })
      .catch((err) => {
        console.error('Failed to load crops:', err);
        setError('Unable to load crops. Please try again.');
      })
      .finally(() => {
        setLoading(false);
      });
  },
    []);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [expandedCropId, setExpandedCropId] = useState<string | null>('crop-wheat');

  const categories = ['All', 'Cereal', 'Oilseed', 'Fiber / Cash Crop', 'Pulse', 'Vegetable / Cash Crop'];

  const filteredCrops = crops.filter((crop) => {
    const matchesCategory =
      selectedCategory === 'All' ||
      crop.category.includes(selectedCategory);

    const q = searchQuery.toLowerCase();

    const soilMatch = getSuitableSoils(crop.suitableSoil).some((soil) =>
      soil.toLowerCase().includes(q)
    );

    const matchesSearch =
      crop.name.toLowerCase().includes(q) ||
      (crop.localName ?? '').toLowerCase().includes(q) ||
      soilMatch;

    return matchesCategory && matchesSearch;
  });
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-emerald-800 to-green-900 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-semibold text-emerald-100">
              Indian Agricultural Encyclopedia • ICAR & PAU Standards
            </span>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black">
              {t('know_crops')} (अपनी फसल को जानें)
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100 max-w-xl">
              Scientific guidelines from land preparation to harvest for major Indian crops: certified varieties, fertilizer schedules, seed rates, and pest management.
            </p>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar w-full sm:w-auto py-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-colors ${selectedCategory === cat
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-200'
                }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search crop, variety, soil..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Crops Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredCrops.map((crop) => {
          const isExpanded = expandedCropId === crop.id;
          return (
            <div
              key={crop.id}
              className="p-5 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-4 hover:border-emerald-400 transition-all text-xs"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                      {crop.category}
                    </span>
                    <span className="text-[10px] font-semibold text-stone-400">
                      {crop.season}
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-stone-900 dark:text-stone-100 mt-1">
                    {crop.name} ({crop.localName ?? '-'})
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setExpandedCropId(isExpanded ? null : crop.id)}
                  className="p-2 rounded-xl text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"
                  aria-label="Toggle details"
                >
                  {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </button>
              </div>

              {/* Quick Specs Grid */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-800/50 border border-stone-100 dark:border-stone-700">
                  <span className="text-[10px] text-stone-400 font-bold uppercase block">Duration</span>
                  <span className="font-extrabold text-stone-800 dark:text-stone-200">
                    {crop.durationDays} Days
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-800/50 border border-stone-100 dark:border-stone-700">
                  <span className="text-[10px] text-stone-400 font-bold uppercase block">Water Need</span>
                  <span className="font-extrabold text-stone-800 dark:text-stone-200">
                    {crop.waterRequirement}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-800/50 border border-stone-100 dark:border-stone-700">
                  <span className="text-[10px] text-stone-400 font-bold uppercase block">Avg Yield</span>
                  <span className="font-extrabold text-emerald-600">
                    {crop.expectedYield ?? 'Not specified'}
                  </span>
                </div>
              </div>

              {/* Soil and Sowing Time */}
              <div className="space-y-1 text-stone-600 dark:text-stone-300">
                <p>
                  <strong className="text-stone-800 dark:text-stone-200">Suitable Soil: </strong>
                  {Array.isArray(crop.suitableSoil) ? (crop.suitableSoil ?? []).join(', ') || 'Not specified' : crop.suitableSoil}
                </p>
                <p>
                  <strong className="text-stone-800 dark:text-stone-200">
                    Sowing Window:{' '}
                  </strong>
                  Not specified
                </p>

                <p>
                  <strong className="text-stone-800 dark:text-stone-200">
                    Harvest Window:{' '}
                  </strong>
                  Not specified
                </p>
              </div>

              {/* Expanded In-depth Technical Agronomy Specs */}
              {isExpanded && (
                <div className="pt-3 border-t border-stone-100 dark:border-stone-800 space-y-3 animate-in fade-in duration-150">
                  {/* Recommended Varieties */}
                  <div>
                    <span className="font-bold text-stone-800 dark:text-stone-200 block mb-1 text-[11px]">
                      High Yielding Certified Varieties:
                    </span>
                    <div>
                      <span className="font-bold text-stone-800 dark:text-stone-200 block mb-1 text-[11px]">
                        Recommended Varieties:
                      </span>
                      <p className="text-stone-600 dark:text-stone-300">
                        Variety information not available.
                      </p>
                    </div>
                  </div>

                  {/* Seed Rate & Fertilizer */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2.5 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40">
                      <span className="font-bold text-emerald-900 dark:text-emerald-300 text-[11px] block">
                        Seed Rate
                      </span>
                      <p className="text-stone-700 dark:text-stone-300 mt-0.5">Not specified</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40">
                      <span className="font-bold text-emerald-900 dark:text-emerald-300 text-[11px] block">
                        Fertilizer (NPK)
                      </span>
                      <p className="text-stone-700 dark:text-stone-300 mt-0.5">{crop.nutrientRequirement ?? 'Not specified'}</p>
                    </div>
                  </div>

                  {/* Pest & Disease Alerts */}
                  <div className="p-3 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/40">
                    <div className="flex items-center gap-1.5 font-bold text-amber-900 dark:text-amber-200 text-[11px] mb-1">
                      <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                      <span>Major Insect Pests & Diseases</span>
                    </div>
                    <p className="text-stone-600 dark:text-stone-300 leading-relaxed">
                      {(crop.commonDiseases ?? []).length > 0
                        ? crop.commonDiseases?.join(' • ') : 'Not specified'}</p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
const getSuitableSoils = (
  value: string[] | string | null | undefined
): string[] => {
  if (Array.isArray(value)) return value;

  if (typeof value === 'string') {
    return value.split(',').map((soil) => soil.trim()).filter(Boolean);
  }

  return [];
};