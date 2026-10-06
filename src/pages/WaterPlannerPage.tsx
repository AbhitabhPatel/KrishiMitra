import React, { useState } from 'react';
import {
  Droplets,
  Calendar,
  CloudRain,
  Sparkles,
  Gauge,
  CheckCircle2,
  Clock,
  Layers,
  ArrowRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { calculateWaterPlannerStats } from '../services/waterPlanner';

export const WaterPlannerPage: React.FC = () => {
  const { t } = useLanguage();
  const { farmerProfile } = useAuth();

  const [daysAgo, setDaysAgo] = useState<number>(6);
  const stats = calculateWaterPlannerStats(farmerProfile.currentCrop, farmerProfile.cropStage, daysAgo);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-teal-800 via-sky-800 to-emerald-900 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-semibold text-sky-100">
              Smart Water Conservation & Irrigation Scheduler
            </span>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black">
              {t('water_planner')} (जल और सिंचाई प्रबंधन)
            </h1>
            <p className="text-xs sm:text-sm text-sky-100 max-w-xl">
              Prevent over-irrigation, save diesel and groundwater electricity, and irrigate precisely when root zones need moisture.
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid: Live Irrigation Countdown (Left 7) + Soil Moisture Gauge (Right 5) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Next Irrigation Countdown (7 Cols) */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-4">
            <div>
              <span className="text-xs font-bold text-stone-400 uppercase tracking-wider block">
                Next Irrigation Schedule
              </span>
              <h2 className="text-lg font-black text-stone-900 dark:text-stone-100 mt-0.5">
                Critical Stage: Crown Root Initiation
              </h2>
            </div>

            <span
              className={`text-xs font-extrabold px-3 py-1 rounded-full ${
                stats.status === 'Optimal'
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
              }`}
            >
              {stats.status}
            </span>
          </div>

          <div className="p-6 rounded-2xl bg-gradient-to-br from-sky-50 to-emerald-50 dark:from-sky-950/40 dark:to-emerald-950/30 border border-sky-200 dark:border-sky-900/60 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-sky-600 text-white flex items-center justify-center shadow-lg shadow-sky-600/30">
                <Clock className="w-8 h-8" />
              </div>
              <div>
                <span className="text-xs font-bold text-sky-900 dark:text-sky-300 block">
                  Countdown to Next Watering
                </span>
                <span className="text-3xl sm:text-4xl font-black text-sky-950 dark:text-white">
                  {stats.daysUntilNextIrrigation} Days Remaining
                </span>
                <p className="text-xs text-sky-800 dark:text-sky-400 mt-0.5 font-semibold">
                  Scheduled for: {stats.recommendedNextIrrigationDate}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setDaysAgo(0)}
              className="px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-600 text-white font-bold text-xs shadow-md transition-colors shrink-0"
            >
              Irrigated Today (Reset)
            </button>
          </div>

          {/* Rain Check Alert */}
          <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200 dark:border-stone-700 flex items-center justify-between text-xs">
            <div className="flex items-center gap-3">
              <CloudRain className="w-5 h-5 text-blue-500 shrink-0" />
              <div>
                <span className="font-bold text-stone-800 dark:text-stone-200">
                  48-Hour Rain Forecast Check
                </span>
                <p className="text-stone-500 text-[11px]">
                  Rain probability is only {stats.rainProbabilityNext48h}%. Safe to irrigate without fear of field flooding.
                </p>
              </div>
            </div>
            <span className="font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
              Clear Window
            </span>
          </div>

          {/* Interactive Last Irrigation Tracker */}
          <div className="space-y-2 text-xs">
            <label className="font-bold text-stone-600 dark:text-stone-300 block">
              Days Since Last Irrigation: <span className="text-emerald-600 font-extrabold">{daysAgo} Days</span>
            </label>
            <input
              type="range"
              min="0"
              max="14"
              value={daysAgo}
              onChange={(e) => setDaysAgo(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
            <div className="flex justify-between text-[10px] text-stone-400">
              <span>0 Days (Today)</span>
              <span>7 Days</span>
              <span>14 Days (Stress)</span>
            </div>
          </div>
        </div>

        {/* Soil Moisture Gauge & Water Calculator (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Soil Moisture Card */}
          <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-stone-400 uppercase tracking-wider text-[10px]">
                Estimated Root Zone Moisture
              </span>
              <Droplets className="w-4 h-4 text-sky-500" />
            </div>

            <div className="text-center py-2">
              <span className="text-5xl font-black text-sky-600 dark:text-sky-400">
                {stats.soilMoisturePercentage}%
              </span>
              <p className="text-stone-500 font-medium mt-1">Available Water Capacity (AWC)</p>
            </div>

            {/* Visual Bar */}
            <div className="w-full bg-stone-100 dark:bg-stone-800 h-3 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  stats.soilMoisturePercentage < 45
                    ? 'bg-red-500'
                    : stats.soilMoisturePercentage < 65
                    ? 'bg-amber-500'
                    : 'bg-sky-500'
                }`}
                style={{ width: `${stats.soilMoisturePercentage}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-stone-100 dark:border-stone-800">
              <div>
                <span className="text-stone-400 block">Crop Daily Need</span>
                <span className="font-bold text-stone-800 dark:text-stone-200">
                  {stats.cropDailyWaterNeedMm} mm / Day
                </span>
              </div>
              <div>
                <span className="text-stone-400 block">Soil Permeability</span>
                <span className="font-bold text-stone-800 dark:text-stone-200">
                  {farmerProfile.soilType} Loam
                </span>
              </div>
            </div>
          </div>

          {/* Electricity & Diesel Saving Tip */}
          <div className="p-5 rounded-3xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 shadow-xs text-xs space-y-2">
            <div className="flex items-center gap-2 font-bold text-amber-900 dark:text-amber-200">
              <Zap className="w-4 h-4 text-amber-600" />
              <span>Energy & Water Conservation Impact</span>
            </div>
            <p className="text-stone-700 dark:text-stone-300 leading-relaxed">
              Delaying irrigation by 2 days based on actual soil moisture saves an estimated ₹650 in tube-well diesel per acre without any yield penalty.
            </p>
          </div>
        </div>
      </div>

      {/* Water Saving Tips */}
      <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-3">
        <h3 className="font-extrabold text-sm text-stone-900 dark:text-stone-100 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-600" />
          <span>Recommended Water Conservation Practices</span>
        </h3>

        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          {stats.waterSavingTips.map((tip, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200 dark:border-stone-700 flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span className="text-stone-700 dark:text-stone-300 leading-relaxed">{tip}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
