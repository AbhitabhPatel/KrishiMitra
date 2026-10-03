import React, { useState } from 'react';
import {
  User,
  MapPin,
  Compass,
  Layers,
  Phone,
  Save,
  CheckCircle2,
  Sparkles,
  RefreshCw,
  Globe,
  Moon,
  Sun,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { SupportedLanguage } from '../types';

export const ProfileSettingsPage: React.FC = () => {
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { farmerProfile, updateProfile } = useAuth();

  const [formData, setFormData] = useState({
    fullName: farmerProfile.fullName,
    phoneNumber: farmerProfile.phoneNumber,
    state: farmerProfile.state,
    district: farmerProfile.district,
    landArea: farmerProfile.landArea,
    soilType: farmerProfile.soilType,
    currentCrop: farmerProfile.currentCrop,
    cropStage: farmerProfile.cropStage,
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(formData);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200 max-w-4xl mx-auto">
      {/* Header Banner */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-emerald-800 to-green-900 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 space-y-1">
          <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-semibold text-emerald-100">
            Digital Farmer Identity & Farm Calibration
          </span>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-black">
            {t('profile_settings')} (किसान प्रोफाइल और खेत विवरण)
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100 max-w-xl">
            Accurate land acreage, soil type, and crop growth stage help KrishiMitra tailor precise fertilizer doses and weather warnings for your specific field.
          </p>
        </div>
      </div>

      {savedSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span>Profile updated successfully! All AI action plans will now reflect these field parameters.</span>
        </div>
      )}

      {/* Profile Form */}
      <form
        onSubmit={handleSubmit}
        className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-6 text-xs"
      >
        {/* Personal Details */}
        <div className="space-y-4">
          <h2 className="text-sm font-extrabold text-stone-900 dark:text-stone-100 border-b border-stone-100 dark:border-stone-800 pb-2">
            Farmer Personal Information
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-stone-600 dark:text-stone-300 block mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                required
                className="w-full px-3.5 py-2.5 rounded-2xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-bold"
              />
            </div>

            <div>
              <label className="font-bold text-stone-600 dark:text-stone-300 block mb-1">
                Mobile Number (for SMS Alerts)
              </label>
              <input
                type="tel"
                value={formData.phoneNumber}
                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-semibold"
              />
            </div>
          </div>
        </div>

        {/* Geographic & Land Parameters */}
        <div className="space-y-4">
          <h2 className="text-sm font-extrabold text-stone-900 dark:text-stone-100 border-b border-stone-100 dark:border-stone-800 pb-2">
            Land & Geographic Location
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="font-bold text-stone-600 dark:text-stone-300 block mb-1">
                State
              </label>
              <input
                type="text"
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                required
                className="w-full px-3.5 py-2.5 rounded-2xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-semibold"
              />
            </div>

            <div>
              <label className="font-bold text-stone-600 dark:text-stone-300 block mb-1">
                District / Tehsil
              </label>
              <input
                type="text"
                value={formData.district}
                onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                required
                className="w-full px-3.5 py-2.5 rounded-2xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-semibold"
              />
            </div>

            <div>
              <label className="font-bold text-stone-600 dark:text-stone-300 block mb-1">
                Total Land Holding (Acres)
              </label>
              <input
                type="number"
                min="0.5"
                step="0.5"
                value={formData.landArea}
                onChange={(e) => setFormData({ ...formData, landArea: Number(e.target.value) })}
                required
                className="w-full px-3.5 py-2.5 rounded-2xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-bold"
              />
            </div>
          </div>
        </div>

        {/* Crop & Agronomy Parameters */}
        <div className="space-y-4">
          <h2 className="text-sm font-extrabold text-stone-900 dark:text-stone-100 border-b border-stone-100 dark:border-stone-800 pb-2">
            Active Crop & Soil Profile
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="font-bold text-stone-600 dark:text-stone-300 block mb-1">
                Active Crop Sown
              </label>
              <select
                value={formData.currentCrop}
                onChange={(e) => setFormData({ ...formData, currentCrop: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-bold"
              >
                <option value="Wheat">Wheat (गेहूं)</option>
                <option value="Paddy / Rice">Paddy / Rice (धान)</option>
                <option value="Mustard">Mustard (सरसों)</option>
                <option value="Cotton">Cotton (कपास)</option>
                <option value="Sugarcane">Sugarcane (गन्ना)</option>
                <option value="Maize">Maize (मक्का)</option>
                <option value="Potato">Potato (आलू)</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-stone-600 dark:text-stone-300 block mb-1">
                Current Growth Stage
              </label>
              <select
                value={formData.cropStage}
                onChange={(e) => setFormData({ ...formData, cropStage: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-bold"
              >
                <option value="Sowing">Sowing (बुवाई)</option>
                <option value="Crown Root Initiation">Crown Root Initiation (सीआरआई)</option>
                <option value="Tillering">Tillering (कल्ले फूटना)</option>
                <option value="Jointing & Booting">Jointing & Booting (गांठें बनना)</option>
                <option value="Flowering / Heading">Flowering / Heading (फूल / बाली)</option>
                <option value="Grain Filling">Grain Filling (दाना भराव)</option>
                <option value="Maturity & Harvest">Maturity & Harvest (कटाई)</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-stone-600 dark:text-stone-300 block mb-1">
                Field Soil Type
              </label>
              <select
                value={formData.soilType}
                onChange={(e) => setFormData({ ...formData, soilType: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-bold"
              >
                <option value="Alluvial">Alluvial (दोमट)</option>
                <option value="Black">Black Cotton (काली)</option>
                <option value="Red / Laterite">Red / Laterite (लाल)</option>
                <option value="Sandy Loam">Sandy Loam (बलुई दोमट)</option>
                <option value="Clayey">Clayey (मटियार)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Application Preferences */}
        <div className="space-y-4">
          <h2 className="text-sm font-extrabold text-stone-900 dark:text-stone-100 border-b border-stone-100 dark:border-stone-800 pb-2">
            App Experience & Display
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-stone-600 dark:text-stone-300 block mb-1">
                Display Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-bold"
              >
                <option value="en">English</option>
                <option value="hi">हिंदी (Hindi)</option>
                <option value="pa">ਪੰਜਾਬੀ (Punjabi)</option>
                <option value="mr">मराठी (Marathi)</option>
                <option value="te">తెలుగు (Telugu)</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-stone-600 dark:text-stone-300 block mb-1">
                Visual Theme
              </label>
              <button
                type="button"
                onClick={toggleTheme}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-bold flex items-center justify-between"
              >
                <span>Current: {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
                {theme === 'dark' ? <Moon className="w-4 h-4 text-amber-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
              </button>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="pt-4 border-t border-stone-100 dark:border-stone-800 flex justify-end">
          <button
            type="submit"
            className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/30 transition-transform hover:scale-102"
          >
            <Save className="w-4 h-4" />
            <span>Save Profile & Recalibrate Engine</span>
          </button>
        </div>
      </form>
    </div>
  );
};
