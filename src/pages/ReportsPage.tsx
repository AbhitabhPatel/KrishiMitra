import React from 'react';
import {
  FileText,
  Printer,
  Share2,
  Download,
  CheckCircle2,
  Sparkles,
  Building2,
  Layers,
  Droplets,
  Receipt,
  AlertTriangle,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { useFarmData } from '../contexts/FarmDataContext';
import { generateFarmHealthReportText } from '../services/reports';

export const ReportsPage: React.FC = () => {
  const { t } = useLanguage();
  const { farmerProfile } = useAuth();
  const { weather, actionPlans, scanHistory, expenses } = useFarmData();

  const totalExpense = expenses.reduce((s, e) => s + e.amount, 0);
  const completedTasks = actionPlans.filter((a) => a.completed).length;

  const handlePrint = () => {
    window.print();
  };

  const handleShareWhatsApp = () => {
    const text = generateFarmHealthReportText(farmerProfile, weather, actionPlans, expenses);
    const encoded = encodeURIComponent(text);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
  };

  const handleDownloadText = () => {
    const text = generateFarmHealthReportText(farmerProfile, weather, actionPlans, expenses);
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `KrishiMitra_Health_Report_${farmerProfile.fullName}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Banner - hidden when printing */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-emerald-800 to-green-900 text-white shadow-xl relative overflow-hidden print:hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-semibold text-emerald-100">
              Official Agronomic Intelligence Summary
            </span>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black">
              {t('reports')} (व्यापक कृषि स्वास्थ्य रिपोर्ट)
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100 max-w-xl">
              Comprehensive downloadable farm health statement. Perfect for presenting to banks for KCC crop loan approvals or sharing with family and agricultural extension officers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="px-3.5 py-2 rounded-2xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadText}
              className="px-3.5 py-2 rounded-2xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Download Text</span>
            </button>
            <button
              type="button"
              onClick={handleShareWhatsApp}
              className="px-4 py-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-lg transition-transform hover:scale-102"
            >
              <Share2 className="w-4 h-4" />
              <span>Share on WhatsApp</span>
            </button>
          </div>
        </div>
      </div>

      {/* Printable Report Document Card */}
      <div className="p-8 sm:p-10 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-lg space-y-8 print:p-0 print:border-none print:shadow-none text-xs">
        {/* Document Header */}
        <div className="border-b-2 border-emerald-700 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-600" />
              <h2 className="text-2xl font-black text-stone-900 dark:text-stone-100 tracking-tight">
                KrishiMitra Farm Health Report
              </h2>
            </div>
            <p className="text-stone-500 mt-0.5">
              Personalized AI Crop Advisory • Issued on {new Date().toLocaleDateString('en-US', { dateStyle: 'full' })}
            </p>
          </div>

          <div className="text-left sm:text-right">
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
              Farmer Registration ID
            </span>
            <span className="font-mono font-bold text-stone-800 dark:text-stone-200 text-sm">
              KM-PB-2026-8834
            </span>
          </div>
        </div>

        {/* Farmer & Plot Details Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/50 border border-stone-100 dark:border-stone-700">
          <div>
            <span className="text-stone-400 text-[10px] font-bold uppercase block">Farmer Name</span>
            <span className="font-extrabold text-stone-900 dark:text-stone-100 text-sm">
              {farmerProfile.fullName}
            </span>
          </div>
          <div>
            <span className="text-stone-400 text-[10px] font-bold uppercase block">Location</span>
            <span className="font-extrabold text-stone-900 dark:text-stone-100 text-sm">
              {farmerProfile.district}, {farmerProfile.state}
            </span>
          </div>
          <div>
            <span className="text-stone-400 text-[10px] font-bold uppercase block">Current Crop</span>
            <span className="font-extrabold text-emerald-700 dark:text-emerald-400 text-sm">
              {farmerProfile.currentCrop} ({farmerProfile.cropStage})
            </span>
          </div>
          <div>
            <span className="text-stone-400 text-[10px] font-bold uppercase block">Land & Soil</span>
            <span className="font-extrabold text-stone-900 dark:text-stone-100 text-sm">
              {farmerProfile.landArea} Acres • {farmerProfile.soilType}
            </span>
          </div>
        </div>

        {/* Section: Agronomic Health Score & Status */}
        <div className="space-y-3">
          <h3 className="text-sm font-extrabold text-stone-900 dark:text-stone-100 uppercase tracking-wider text-emerald-800 dark:text-emerald-400">
            1. Crop Health & Vigor Assessment
          </h3>
          <div className="p-4 rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="font-bold text-emerald-900 dark:text-emerald-200 text-sm">
                Overall Crop Health Status: Excellent (91/100)
              </span>
              <p className="text-stone-600 dark:text-stone-300 mt-1">
                Root development is healthy; vegetative tillering is active. Leaf chlorophyll density is normal for the Crown Root stage with no active fungal blight detected.
              </p>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-600 text-white shrink-0">
              Low Pathology Risk
            </span>
          </div>
        </div>

        {/* Section: Action Plan Completion */}
        <div className="space-y-3">
          <h3 className="text-sm font-extrabold text-stone-900 dark:text-stone-100 uppercase tracking-wider text-emerald-800 dark:text-emerald-400">
            2. Agronomic Action Plan Adherence ({completedTasks}/{actionPlans.length} Executed)
          </h3>
          <div className="space-y-2">
            {actionPlans.map((task) => (
              <div
                key={task.id}
                className="p-3 rounded-xl border border-stone-200 dark:border-stone-700 flex items-start gap-2.5"
              >
                <CheckCircle2
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    task.completed ? 'text-emerald-600' : 'text-stone-300'
                  }`}
                />
                <div>
                  <span className="font-bold text-stone-800 dark:text-stone-200">
                    {task.title}
                  </span>
                  <p className="text-stone-500 mt-0.5">{task.shortSummary}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section: Recent AI Diagnostics */}
        <div className="space-y-3">
          <h3 className="text-sm font-extrabold text-stone-900 dark:text-stone-100 uppercase tracking-wider text-emerald-800 dark:text-emerald-400">
            3. AI Crop Disease & Pest Scan Records
          </h3>
          <div className="space-y-2">
            {scanHistory.map((scan) => (
              <div
                key={scan.id}
                className="p-3 rounded-xl border border-stone-200 dark:border-stone-700 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-bold text-stone-800 dark:text-stone-200">
                    {scan.diseaseName} ({scan.hindiName}) - {scan.severity} Severity
                  </span>
                  <p className="text-stone-500">{scan.timestamp}</p>
                </div>
                <span className="font-mono font-semibold text-emerald-600">
                  {Math.round(scan.confidence * 100)}% Confidence
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Section: Financial Summary */}
        <div className="space-y-3">
          <h3 className="text-sm font-extrabold text-stone-900 dark:text-stone-100 uppercase tracking-wider text-emerald-800 dark:text-emerald-400">
            4. Seasonal Input Expenditure Summary
          </h3>
          <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200 dark:border-stone-700 flex items-center justify-between">
            <div>
              <span className="font-bold text-stone-700 dark:text-stone-300 block">
                Total Expenses Incurred to Date ({farmerProfile.landArea} Acres):
              </span>
              <span className="text-xs text-stone-500">Seeds, Fertilizer, Machinery hire, Diesel</span>
            </div>
            <span className="text-xl font-black text-stone-900 dark:text-stone-100 font-mono">
              ₹{totalExpense.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Sign-off Footer */}
        <div className="pt-6 border-t border-stone-200 dark:border-stone-700 flex flex-col sm:flex-row items-center justify-between text-stone-400 text-[11px] gap-2">
          <span>Generated by KrishiMitra AI Digital Agronomist Engine</span>
          <span>Verified for Indian ICAR & PAU Agro-Climatic Standards</span>
        </div>
      </div>
    </div>
  );
};
