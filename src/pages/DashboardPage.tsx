import React from 'react';
import {
  Sparkles,
  Camera,
  MessageSquareText,
  Calendar,
  CloudSun,
  Droplets,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldCheck,
  ChevronRight,
  Compass,
  FileText,
  RefreshCw,
  Volume2,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useFarmData } from '../contexts/FarmDataContext';
import { calculateWaterPlannerStats } from '../services/waterPlanner';
import { speechService } from '../services/speech';

interface DashboardPageProps {
  onNavigate: (route: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { farmerProfile } = useAuth();
  const { language, t } = useLanguage();
  const {
    actionPlans,
    loadingActionPlan,
    setSelectedActionDetail,
    toggleActionCompleted,
    refreshActionPlan,
    weather,
    emergencyAlert,
    dismissEmergencyAlert,
    triggerEmergencyAlert,
    cropScans,
  } = useFarmData();

  const waterStats = calculateWaterPlannerStats(farmerProfile.currentCrop, farmerProfile.cropStage, 6);
  const latestScan = cropScans[0];
  const pendingActions = actionPlans.filter((a) => !a.completed);

  const handleSpeakOverview = () => {
    const text = `राम राम ${farmerProfile.fullName} जी। आपकी ${farmerProfile.currentCrop} फसल की स्थिति अच्छी है। आज के मुख्य काम: ${pendingActions[0]?.title || 'खेत का निरीक्षण करें'}। मौसम साफ है, तापमान ${weather.currentTemp} डिग्री है।`;
    speechService.speak(text, language);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* 1. Emergency Weather/Disaster Banner if active */}
      {emergencyAlert?.active && (
        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-pulse">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-red-600 text-white shrink-0 mt-0.5 shadow-xs">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-red-600 text-white uppercase tracking-wider">
                  {emergencyAlert.severity}
                </span>
                <span className="text-[11px] text-red-600 dark:text-red-400 font-medium">
                  {emergencyAlert.issuedAt}
                </span>
              </div>
              <h3 className="font-extrabold text-sm sm:text-base text-red-900 dark:text-red-200 mt-1">
                {emergencyAlert.headline}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            <button
              type="button"
              onClick={() => onNavigate('weather')}
              className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs transition-colors"
            >
              View Guidance
            </button>
            <button
              type="button"
              onClick={dismissEmergencyAlert}
              className="px-2.5 py-1.5 rounded-xl text-stone-500 hover:bg-stone-200 dark:hover:bg-stone-800 text-xs font-medium"
            >
              Dismiss
            </button>
            <button
              onClick={() =>
                triggerEmergencyAlert({
                  active: true,
                  type: 'Heavy Rain',
                  severity: 'Warning',
                  headline: 'Test emergency alert',
                  guidance: [
                    'This is a test notification.',
                    'No actual weather emergency is reported.',
                  ],
                  issuedAt: new Date().toISOString(),
                })
              }
            >
              Test Emergency Alert
            </button>
          </div>
        </div>
      )}

      {/* 2. Farmer Header & Farm Status Capsule */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-green-800 text-white shadow-xl shadow-emerald-900/10 relative overflow-hidden">
        {/* Subtle decorative background glow */}
        <div className="absolute -right-12 -bottom-12 w-64 h-64 rounded-full bg-emerald-500/20 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-xs text-xs font-semibold text-emerald-100">
                🌾 {farmerProfile.state}, {farmerProfile.district}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400/30 text-amber-200 text-xs font-semibold">
                Rabi Season 2026-27
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight">
              {t('greeting')}, {farmerProfile.fullName.split(' ')[0]}!
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100 max-w-xl">
              Your <strong className="text-white">{farmerProfile.currentCrop}</strong> is currently at{' '}
              <strong className="text-amber-300">{farmerProfile.cropStage}</strong> stage. Soil moisture is optimal for crown root initiation.
            </p>
          </div>

          {/* Quick Voice Readout & Crop Action */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleSpeakOverview}
              className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/15 hover:bg-white/25 backdrop-blur border border-white/20 text-xs font-bold transition-all"
            >
              <Volume2 className="w-4 h-4 text-amber-300" />
              <span>Voice Summary</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('scan-crop')}
              className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs font-extrabold shadow-lg shadow-amber-400/30 transition-all hover:scale-102"
            >
              <Camera className="w-4 h-4" />
              <span>Scan Crop Health</span>
            </button>
          </div>
        </div>

        {/* Farm Attributes Strip */}
        <div className="mt-5 pt-4 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-emerald-100">
          <div>
            <span className="text-[10px] text-emerald-300 uppercase tracking-wider block">Land Area</span>
            <span className="font-bold text-white text-sm">{farmerProfile.landArea} Acres</span>
          </div>
          <div>
            <span className="text-[10px] text-emerald-300 uppercase tracking-wider block">Soil Type</span>
            <span className="font-bold text-white text-sm">{farmerProfile.soilType}</span>
          </div>
          <div>
            <span className="text-[10px] text-emerald-300 uppercase tracking-wider block">Irrigation Source</span>
            <span className="font-bold text-white text-sm">{farmerProfile.irrigationSource}</span>
          </div>
          <div>
            <span className="text-[10px] text-emerald-300 uppercase tracking-wider block">Village</span>
            <span className="font-bold text-white text-sm truncate block">{farmerProfile.village}</span>
          </div>
        </div>
      </div>

      {/* 3. Key Metrics Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Crop Health Score */}
        <div
          onClick={() => onNavigate('scan-crop')}
          className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs hover:border-emerald-500 cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Crop Health Score</span>
            <span className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-emerald-700 dark:text-emerald-400">
              {latestScan?.healthScore || 88}
            </span>
            <span className="text-xs text-stone-400">/ 100</span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 ml-auto">
              Good
            </span>
          </div>
          <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1 line-clamp-1">
            {latestScan?.aiRecommendation?.summary ?? 'No active diseases detected'}
          </p>
        </div>

        {/* Metric 2: Next Irrigation Countdown */}
        <div
          onClick={() => onNavigate('water-planner')}
          className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs hover:border-emerald-500 cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Next Irrigation</span>
            <span className="p-1.5 rounded-lg bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300">
              <Droplets className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-sky-700 dark:text-sky-400">
              {waterStats.daysUntilNextIrrigation} Days
            </span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300 ml-auto">
              {waterStats.soilMoisturePercentage}% Moisture
            </span>
          </div>
          <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1">
            Scheduled for {waterStats.recommendedNextIrrigationDate}
          </p>
        </div>

        {/* Metric 3: Weather Window */}
        <div
          onClick={() => onNavigate('weather')}
          className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs hover:border-emerald-500 cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Weather Window</span>
            <span className="p-1.5 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
              <CloudSun className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-stone-900 dark:text-stone-100">
              {weather.currentTemp}°C
            </span>
            <span className="text-xs text-stone-500">{weather.condition}</span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 ml-auto">
              10% Rain
            </span>
          </div>
          <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1">
            Humidity: {weather.humidity}% • Wind: {weather.windSpeed} km/h
          </p>
        </div>

        {/* Metric 4: Mandi Wheat Price */}
        <div
          onClick={() => onNavigate('market-prices')}
          className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs hover:border-emerald-500 cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Khanna Mandi Bhav</span>
            <span className="p-1.5 rounded-lg bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-300">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-emerald-700 dark:text-emerald-400">
              ₹2,465
            </span>
            <span className="text-xs text-stone-400">/ Qtl</span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 ml-auto">
              +₹35 Today
            </span>
          </div>
          <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-1 font-medium">
            +₹190 above MSP (₹2,275)
          </p>
        </div>
      </div>

      {/* 4. Main Dual Column Layout: AI Action Plan + Right Intelligence Column */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Today's AI Action Plan */}
        <div className="lg:col-span-2 space-y-4">
          <div className="p-5 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-stone-900 dark:text-stone-100">
                    {t('ai_action_plan')}
                  </h2>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    Personalized tasks for your soil & crop stage
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={refreshActionPlan}
                  disabled={loadingActionPlan}
                  className="p-2 rounded-xl text-stone-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
                  title="Refresh Action Plan"
                >
                  <RefreshCw className={`w-4 h-4 ${loadingActionPlan ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('action-plan')}
                  className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1"
                >
                  View All ({actionPlans.length}) <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Action Items List */}
            <div className="space-y-3">
              {actionPlans.slice(0, 3).map((task) => (
                <div
                  key={task.id}
                  className={`p-4 rounded-2xl border transition-all ${task.completed
                      ? 'bg-stone-50 dark:bg-stone-800/40 border-stone-200 dark:border-stone-800 opacity-70'
                      : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 hover:border-emerald-300 dark:hover:border-emerald-800 shadow-xs'
                    }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => toggleActionCompleted(task.id)}
                        className={`mt-0.5 w-5 h-5 rounded-lg border flex items-center justify-center transition-colors ${task.completed
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-stone-300 dark:border-stone-600 hover:border-emerald-500'
                          }`}
                      >
                        {task.completed && <CheckCircle2 className="w-4 h-4" />}
                      </button>

                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${task.priority === 'High'
                                ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                              }`}
                          >
                            {task.priority} Priority
                          </span>
                          <span className="text-[10px] font-semibold text-stone-500">
                            {task.category}
                          </span>
                          <span className="text-[10px] text-stone-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {task.bestTimeToPerform}
                          </span>
                        </div>

                        <h4
                          className={`text-sm font-bold mt-1 ${task.completed
                              ? 'line-through text-stone-400'
                              : 'text-stone-900 dark:text-stone-100'
                            }`}
                        >
                          {task.title}
                        </h4>

                        <p className="text-xs text-stone-600 dark:text-stone-300 mt-1 leading-relaxed">
                          {task.shortSummary}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedActionDetail(task)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 text-emerald-800 dark:text-emerald-300 text-xs font-bold shrink-0 transition-colors"
                    >
                      {t('view_details')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Action Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => onNavigate('scan-crop')}
              className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-emerald-500 text-left transition-all group"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
                <Camera className="w-5 h-5" />
              </div>
              <h4 className="text-xs font-extrabold text-stone-900 dark:text-stone-100">Scan Crop</h4>
              <p className="text-[11px] text-stone-500 mt-0.5">Detect pests & disease</p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('ai-chat')}
              className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-emerald-500 text-left transition-all group"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-400 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
                <MessageSquareText className="w-5 h-5" />
              </div>
              <h4 className="text-xs font-extrabold text-stone-900 dark:text-stone-100">Ask AI Agronomist</h4>
              <p className="text-[11px] text-stone-500 mt-0.5">24/7 farming advice</p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('crop-planner')}
              className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-emerald-500 text-left transition-all group"
            >
              <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
                <Compass className="w-5 h-5" />
              </div>
              <h4 className="text-xs font-extrabold text-stone-900 dark:text-stone-100">Crop Planner</h4>
              <p className="text-[11px] text-stone-500 mt-0.5">High profit crops</p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-emerald-500 text-left transition-all group"
            >
              <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-400 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
                <FileText className="w-5 h-5" />
              </div>
              <h4 className="text-xs font-extrabold text-stone-900 dark:text-stone-100">Farm Report</h4>
              <p className="text-[11px] text-stone-500 mt-0.5">Download PDF summary</p>
            </button>
          </div>
        </div>

        {/* Right 1 Col: Government Schemes & Weather Advisory */}
        <div className="space-y-4">
          {/* Government Scheme Card */}
          <div className="p-5 rounded-3xl bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-950/30 dark:to-indigo-950/20 border border-purple-200 dark:border-purple-900/40 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold text-purple-800 dark:text-purple-300 uppercase tracking-wider">
                Government Scheme
              </span>
              <span className="px-2 py-0.5 rounded-full bg-purple-200 dark:bg-purple-900 text-purple-800 dark:text-purple-200 text-[10px] font-bold">
                Active
              </span>
            </div>
            <h3 className="font-extrabold text-sm text-stone-900 dark:text-stone-100">
              PM-KISAN: 17th Installment
            </h3>
            <p className="text-xs text-stone-600 dark:text-stone-300 mt-1 leading-relaxed">
              ₹2,000 direct income support credited. Complete your eKYC and Aadhaar seeding to ensure continued quarterly benefits.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('government-schemes')}
              className="mt-3 w-full py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center justify-center gap-1 shadow-xs transition-colors"
            >
              <span>Check Eligibility</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Quick Mandi Ticker */}
          <div className="p-5 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-extrabold text-sm text-stone-900 dark:text-stone-100">
                Live Mandi Bhav
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('market-prices')}
                className="text-xs text-emerald-700 dark:text-emerald-400 font-bold hover:underline"
              >
                More
              </button>
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2 rounded-xl bg-stone-50 dark:bg-stone-800/50">
                <div>
                  <p className="font-bold text-stone-800 dark:text-stone-200">Wheat (HD 3086)</p>
                  <p className="text-[11px] text-stone-400">Khanna Mandi</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-emerald-700 dark:text-emerald-400">₹2,465 / Qtl</p>
                  <p className="text-[10px] text-emerald-600">+₹35</p>
                </div>
              </div>

              <div className="flex items-center justify-between p-2 rounded-xl bg-stone-50 dark:bg-stone-800/50">
                <div>
                  <p className="font-bold text-stone-800 dark:text-stone-200">Paddy Basmati 1509</p>
                  <p className="text-[11px] text-stone-400">Amritsar Mandi</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-emerald-700 dark:text-emerald-400">₹4,120 / Qtl</p>
                  <p className="text-[10px] text-emerald-600">+₹45</p>
                </div>
              </div>

              <div className="flex items-center justify-between p-2 rounded-xl bg-stone-50 dark:bg-stone-800/50">
                <div>
                  <p className="font-bold text-stone-800 dark:text-stone-200">Mustard</p>
                  <p className="text-[11px] text-stone-400">Bathinda Mandi</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-emerald-700 dark:text-emerald-400">₹5,750 / Qtl</p>
                  <p className="text-[10px] text-emerald-600">+₹80</p>
                </div>
              </div>
            </div>
          </div>

          {/* Kisan Call Center Card */}
          <div className="p-4 rounded-3xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 block">
                Toll Free Farmer Support
              </span>
              <p className="text-xs font-black text-emerald-950 dark:text-emerald-200 mt-0.5">
                Kisan Call Center: 1800-180-1551
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('expert-help')}
              className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold shadow-xs shrink-0"
            >
              Call
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
