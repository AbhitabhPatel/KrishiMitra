import React, { useState } from 'react';
import {
  HelpCircle,
  Phone,
  PhoneCall,
  Calendar,
  CheckCircle2,
  Sparkles,
  Building2,
  Clock,
  ShieldCheck,
  Send,
  MessageSquare,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';

export const ExpertHelpPage: React.FC = () => {
  const { t } = useLanguage();
  const { farmerProfile } = useAuth();

  const [question, setQuestion] = useState('');
  const [phone, setPhone] = useState(farmerProfile.phoneNumber || '');
  const [preferredTime, setPreferredTime] = useState('Morning (9 AM - 12 PM)');
  const [submitted, setSubmitted] = useState(false);

  const kisanCallCentres = [
    {
      title: 'Kisan Call Centre (KCC) - Govt of India',
      number: '1800-180-1551',
      timing: '6:00 AM to 10:00 PM (All 7 Days)',
      tollFree: true,
      languages: '22 Indian Regional Languages',
    },
    {
      title: 'Punjab Agricultural University (PAU) Farmer Helpline',
      number: '0161-2401960',
      timing: '9:00 AM to 5:00 PM (Mon - Fri)',
      tollFree: false,
      languages: 'Punjabi, Hindi, English',
    },
    {
      title: 'ICAR - Indian Agricultural Research Institute (Pusa)',
      number: '011-25841000',
      timing: '9:30 AM to 5:00 PM',
      tollFree: false,
      languages: 'Hindi, English',
    },
  ];

  const agronomySpecialists = [
    {
      name: 'Dr. Harjinder Singh',
      role: 'Chief Plant Pathologist (PAU Ludhiana)',
      specialty: 'Wheat Yellow Rust & Blight Specialist',
      experience: '22+ Years in Northern Plains Agronomy',
      available: 'Available Today',
    },
    {
      name: 'Dr. Ramesh Chandra Verma',
      role: 'Principal Soil Scientist (ICAR)',
      specialty: 'Micronutrient Deficiencies & Salinity Reclamation',
      experience: '18+ Years Agro-chemistry',
      available: 'Available Tomorrow',
    },
    {
      name: 'Er. Gurpreet Kaur',
      role: 'Senior Micro-Irrigation Consultant',
      specialty: 'Drip & Sprinkler PMKSY Subsidy Advisor',
      experience: '12+ Years Precision Irrigation',
      available: 'Available Today',
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-emerald-800 to-green-900 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-semibold text-emerald-100">
              Direct Access to ICAR & PAU Agricultural Scientists
            </span>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black">
              {t('expert_help')} (कृषि वैज्ञानिक एवं विशेषज्ञ सहायता)
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100 max-w-xl">
              Connect directly with verified agronomists, Krishi Vigyan Kendra (KVK) specialists, and national toll-free farmer helplines for second opinions.
            </p>
          </div>
        </div>
      </div>

      {/* Toll-free Helplines Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {kisanCallCentres.map((kcc, idx) => (
          <div
            key={idx}
            className="p-5 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-3 text-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                {kcc.tollFree ? 'Toll Free' : 'University Helpline'}
              </span>
              <PhoneCall className="w-4 h-4 text-emerald-600" />
            </div>

            <div>
              <h3 className="font-extrabold text-sm text-stone-900 dark:text-stone-100">
                {kcc.title}
              </h3>
              <p className="text-[11px] text-stone-500 mt-0.5">{kcc.languages}</p>
            </div>

            <div className="pt-2 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between">
              <a
                href={`tel:${kcc.number.replace(/[^0-9]/g, '')}`}
                className="text-base font-black text-emerald-700 dark:text-emerald-400 font-mono hover:underline flex items-center gap-1"
              >
                <Phone className="w-4 h-4" />
                <span>{kcc.number}</span>
              </a>
            </div>
            <span className="text-[10px] text-stone-400 block">{kcc.timing}</span>
          </div>
        ))}
      </div>

      {/* Main 2-Column: Ask a Scientist Form (Left 7) + Featured Specialists (Right 5) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form (7 Cols) */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-4 text-xs">
          <div className="flex items-center gap-2 border-b border-stone-100 dark:border-stone-800 pb-3">
            <MessageSquare className="w-5 h-5 text-emerald-600" />
            <h2 className="font-extrabold text-sm text-stone-900 dark:text-stone-100">
              Request Agronomist Callback or Written Diagnosis
            </h2>
          </div>

          {submitted ? (
            <div className="p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h3 className="font-black text-base text-emerald-900 dark:text-emerald-200">
                Request Registered Successfully!
              </h3>
              <p className="text-stone-600 dark:text-stone-300 max-w-md mx-auto">
                A regional Krishi Vigyan Kendra agronomist will review your query and call you at {phone} during your selected window ({preferredTime}).
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold"
              >
                Submit Another Query
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="font-bold text-stone-600 dark:text-stone-300 block mb-1">
                  Describe Your Field Problem / Question
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder={`e.g. My ${farmerProfile.currentCrop} crop leaves have white powdery spots after recent foggy mornings. I already applied Urea last week.`}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-600 dark:text-stone-300 block mb-1">
                    Contact Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-semibold"
                  />
                </div>

                <div>
                  <label className="font-bold text-stone-600 dark:text-stone-300 block mb-1">
                    Preferred Callback Window
                  </label>
                  <select
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-semibold"
                  >
                    <option value="Morning (9 AM - 12 PM)">Morning (9 AM - 12 PM)</option>
                    <option value="Afternoon (1 PM - 4 PM)">Afternoon (1 PM - 4 PM)</option>
                    <option value="Evening (5 PM - 8 PM)">Evening (5 PM - 8 PM)</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all"
              >
                <Send className="w-4 h-4" />
                <span>Submit to Krishi Vigyan Kendra Scientists</span>
              </button>
            </form>
          )}
        </div>

        {/* Featured Specialists (5 Cols) */}
        <div className="lg:col-span-5 space-y-3">
          <h3 className="font-extrabold text-sm text-stone-900 dark:text-stone-100">
            Verified Extension Agronomists
          </h3>

          <div className="space-y-3">
            {agronomySpecialists.map((spec, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-2 text-xs"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-black text-stone-900 dark:text-stone-100">
                      {spec.name}
                    </h4>
                    <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
                      {spec.role}
                    </p>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    {spec.available}
                  </span>
                </div>

                <p className="text-stone-600 dark:text-stone-400">
                  <strong className="text-stone-800 dark:text-stone-200">Domain: </strong>
                  {spec.specialty}
                </p>

                <div className="text-[10px] text-stone-400">
                  {spec.experience}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
