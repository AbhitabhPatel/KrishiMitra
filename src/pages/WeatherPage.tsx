import React from 'react';
import {
  CloudSun,
  Droplets,
  Wind,
  Sun,
  CloudRain,
  Compass,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { useFarmData } from '../contexts/FarmDataContext';



export const WeatherPage: React.FC = () => {
  const { t } = useLanguage();
  const { farmerProfile } = useAuth();
  const {
    weather,
    emergencyAlert,
    triggerEmergencyAlert,
    dismissEmergencyAlert,
  } = useFarmData();

  const agroAdvisories = [
    {
      operation: 'Chemical Pesticide & Fungicide Spray',
      status: 'Not Recommended Today',
      safe: false,
      reason: 'High wind gusts (18 km/h) causing spray drift and rain clouds developing.',
    },
    {
      operation: 'Urea / Fertilizer Top Dressing',
      status: 'Highly Recommended',
      safe: true,
      reason: 'Upcoming clear afternoon ensures quick dissolution without leaching losses.',
    },
    {
      operation: 'Field Irrigation',
      status: 'Hold for 48 Hours',
      safe: false,
      reason: 'Light precipitation probability in surrounding sub-districts.',
    },
    {
      operation: 'Seedbed Preparation / Harrowing',
      status: 'Safe to Proceed',
      safe: true,
      reason: 'Soil moisture profile allows excellent seedbed friability and pulverization.',
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-emerald-800 via-teal-800 to-green-900 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-semibold text-emerald-100">
              IMD Agro-Meteorological Live Feed • {weather.location}
            </span>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black">
              {t('weather')} (मौसम और कृषि सलाह)
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100 max-w-xl">
              Micro-climate hyper-local weather intelligence designed specifically for crop safety, spray timings, and water saving.
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-end mb-4">
        <button
          type="button"
          onClick={() =>
            triggerEmergencyAlert({
              active: true,
              type: 'Heavy Rain',
              severity: 'Warning',
              headline: 'Test emergency alert for notification testing',
              guidance: [
                'This is a test alert.',
                'No real weather emergency is being reported.',
              ],
              issuedAt: new Date().toISOString(),
            })
          }
          className="px-4 py-2 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700 transition-colors"
        >
          Trigger Emergency Alert
        </button>
      </div>

      <button
        type="button"
        onClick={() =>
          triggerEmergencyAlert({
            active: true,
            type: 'Heatwave',
            severity: 'Critical Red Alert',
            headline: 'Extreme heat alert: 45°C temperature detected.',
            guidance: [
              'Avoid field work during peak afternoon heat.',
              'Provide sufficient drinking water for workers and livestock.',
              'Irrigate crops according to soil moisture and crop requirements.',
              'Monitor crops for heat stress and wilting.',
            ],
            issuedAt: new Date().toISOString(),
          })
        }
        className="px-4 py-2 rounded-xl bg-orange-600 text-white font-bold hover:bg-orange-700 transition-colors"
      >
        Test Heatwave Alert
      </button>

      {/* Emergency Alert Warning if Active */}
      {emergencyAlert?.active && (
        <div className="p-5 rounded-3xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 shadow-xs space-y-3">
          <div className="flex items-center gap-2.5 text-red-700 dark:text-red-300">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <span className="font-extrabold text-sm">{emergencyAlert.headline}</span>
          </div>

          <div className="space-y-1.5 pl-7 text-xs text-stone-700 dark:text-stone-300">
            <span className="font-bold text-red-900 dark:text-red-200 block mb-1">
              Urgent Agronomy Action Instructions:
            </span>
            {emergencyAlert.guidance.map((g, i) => (
              <p key={i} className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-red-200 dark:bg-red-900 text-red-800 dark:text-red-200 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span>{g}</span>
              </p>
            ))}

          </div>
        </div>
      )}

      {/* Current Conditions Card */}
      <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-stone-100 dark:border-stone-800 pb-6">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-3xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shadow-inner">
              <CloudSun className="w-12 h-12" />
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl sm:text-5xl font-black text-stone-900 dark:text-stone-100">
                  {weather.currentTemp}°C
                </span>
                <span className="text-sm font-semibold text-stone-500">
                  Feels like {weather.feelsLike}°C
                </span>
              </div>
              <p className="text-base font-bold text-emerald-800 dark:text-emerald-400 mt-1">
                {weather.condition} • {weather.location}
              </p>
            </div>
          </div>

          {/* Core Metric Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-2xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-700">
              <span className="text-stone-400 font-bold uppercase text-[10px] block mb-1 flex items-center gap-1">
                <Droplets className="w-3.5 h-3.5 text-sky-500" /> Humidity
              </span>
              <span className="font-extrabold text-stone-900 dark:text-stone-100 text-sm">
                {weather.humidity}%
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-700">
              <span className="text-stone-400 font-bold uppercase text-[10px] block mb-1 flex items-center gap-1">
                <Wind className="w-3.5 h-3.5 text-emerald-500" /> Wind
              </span>
              <span className="font-extrabold text-stone-900 dark:text-stone-100 text-sm">
                {weather.windSpeed} km/h
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-700">
              <span className="text-stone-400 font-bold uppercase text-[10px] block mb-1 flex items-center gap-1">
                <CloudRain className="w-3.5 h-3.5 text-blue-500" /> Rain Prob.
              </span>
              <span className="font-extrabold text-stone-900 dark:text-stone-100 text-sm">
                {weather.rainfallProb}%
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-700">
              <span className="text-stone-400 font-bold uppercase text-[10px] block mb-1 flex items-center gap-1">
                <Sun className="w-3.5 h-3.5 text-amber-500" /> Sunrise / Sunset
              </span>
              <span className="font-extrabold text-stone-900 dark:text-stone-100 text-xs">
                {weather.sunrise} / {weather.sunset}
              </span>
            </div>
          </div>
        </div>

        {/* 7-Day Forecast Row */}
        <div className="mt-6">
          <h3 className="font-extrabold text-sm text-stone-900 dark:text-stone-100 mb-3 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-600" />
            <span>7-Day Agricultural Forecast</span>
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 text-center text-xs">
            {weather.forecast?.map((day, idx) => (
              <div
                key={idx}
                className="p-3 rounded-2xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200 dark:border-stone-700 hover:border-emerald-500 transition-colors"
              >
                <span className="font-extrabold text-stone-800 dark:text-stone-200 block text-xs">
                  {day.day}
                </span>
                <span className="text-[10px] text-stone-400 block mb-2">{day.date}</span>

                <CloudSun className="w-7 h-7 mx-auto text-amber-500 my-1" />

                <div className="font-bold text-stone-900 dark:text-stone-100 text-sm">
                  {day.maxTemp}° / <span className="text-stone-400">{day.minTemp}°</span>
                </div>

                <div className="mt-2 text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                  {day.rainProb}% Rain
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Field Operations Suitability Matrix */}
      <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-4">
        <h3 className="font-extrabold text-sm text-stone-900 dark:text-stone-100 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-600" />
          <span>Agricultural Operations Suitability Matrix</span>
        </h3>

        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          {agroAdvisories.map((item, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-2xl border ${item.safe
                ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60'
                : 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/60'
                }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-stone-900 dark:text-stone-100">
                  {item.operation}
                </span>
                <span
                  className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1 ${item.safe
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200'
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200'
                    }`}
                >
                  {item.safe ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                  {item.status}
                </span>
              </div>
              <p className="text-stone-600 dark:text-stone-400 leading-relaxed">
                {item.reason}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
