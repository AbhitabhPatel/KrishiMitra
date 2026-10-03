import React, { useState } from 'react';
import {
  Compass,
  Sparkles,
  TrendingUp,
  Droplets,
  Clock,
  ShieldCheck,
  Building2,
  CheckCircle2,
  Calendar,
  Layers,
  ArrowRight,
  Loader2,
  IndianRupee,
  Coins,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { generateCropPlan, CropPlannerResult } from '../services/gemini';

export const CropPlannerPage: React.FC = () => {
  const { language, t } = useLanguage();
  const { farmerProfile } = useAuth();

  const [state, setState] = useState(farmerProfile.state || 'Punjab');
  const [district, setDistrict] = useState(farmerProfile.district || 'Ludhiana');
  const [landArea, setLandArea] = useState<number>(farmerProfile.landArea || 4);
  const [soilType, setSoilType] = useState<string>(farmerProfile.soilType || 'Alluvial');
  const [waterAvailability, setWaterAvailability] = useState<string>('Tube well (Assured)');
  const [budget, setBudget] = useState<number>(60000);
  const [season, setSeason] = useState<string>('Rabi (Winter)');

  const [isPlanning, setIsPlanning] = useState(false);
  const [planResult, setPlanResult] = useState<CropPlannerResult | null>({
    bestCrop: {
      name: 'Wheat (HD 3086 / DBW 222)',
      hindiName: 'गेहूं',
      suitabilityScore: 94,
      reason: 'Optimal for Punjab alluvial loamy soils with assured tube well irrigation. High yield potential (22-25 q/acre) with steady government MSP procurement (₹2,275/Qtl).',
      expectedInvestment: 48000,
      estimatedYield: '22-25 Quintals / Acre (92 Qtl Total)',
      estimatedRevenue: 209300,
      estimatedProfit: 161300,
      roiPercentage: '336%',
      waterRequirement: 'Medium (4-5 irrigations at critical CRI and booting stages)',
      harvestDuration: '140-150 Days',
      riskLevel: 'Low',
      fertilizerSchedule: [
        { stage: 'Basal / Sowing', recommendation: 'DAP 55 kg + MOP 20 kg + Zinc 10 kg per acre' },
        { stage: 'Crown Root (21 DAS)', recommendation: 'Urea 35 kg / acre before first light irrigation' },
        { stage: 'Tillering (45 DAS)', recommendation: 'Urea 35 kg / acre top dressed' },
        { stage: 'Flag Leaf / Earhead', recommendation: 'Foliar spray 00:52:34 @ 1.5 kg / acre' },
      ],
      governmentSchemes: [
        'PM-KISAN: ₹6,000 annual direct benefit transfer',
        'PM Fasal Bima Yojana: 1.5% premium cap for Rabi season',
        'Sub-Mission on Agricultural Mechanization (SMAM): 50% subsidy on seed-cum-fertilizer drills',
      ],
    },
    alternativeCrops: [
      {
        name: 'Mustard (Giriraj / Pusa 31)',
        hindiName: 'सरसों',
        suitabilityScore: 89,
        expectedInvestment: 26000,
        estimatedProfit: 142000,
        waterRequirement: 'Low (2-3 irrigations, highly drought resilient)',
        harvestDuration: '125-135 Days',
        keyAdvantage: '35% less water need than wheat with very high oilseed mandi demand (₹5,650/Qtl).',
      },
      {
        name: 'Chickpea / Gram (PBG 7)',
        hindiName: 'चना',
        suitabilityScore: 82,
        expectedInvestment: 22000,
        estimatedProfit: 118000,
        waterRequirement: 'Low (1-2 irrigations)',
        harvestDuration: '130-140 Days',
        keyAdvantage: 'Atmospheric nitrogen fixation replenishes soil health for subsequent Kharif paddy.',
      },
    ],
  });

  const handleGeneratePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPlanning(true);
    try {
      const res = await generateCropPlan({
        state,
        district,
        landArea,
        soilType,
        budget,
        waterAvailability,
        season,
        language,
      });
      setPlanResult(res);
    } catch (err) {
      console.warn('Crop plan generation error:', err);
    } finally {
      setIsPlanning(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-emerald-800 to-green-900 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-semibold text-emerald-100">
              Profit Maximization & Soil Matching Engine
            </span>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black">
              {t('crop_planner')} (स्मार्ट फसल योजना)
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100 max-w-xl">
              Determine the most profitable, water-efficient, and market-resilient crop for your upcoming season before sowing a single seed.
            </p>
          </div>
        </div>
      </div>

      {/* Form and Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Farm Parameters Form (4 Cols) */}
        <div className="lg:col-span-4">
          <form
            onSubmit={handleGeneratePlan}
            className="p-5 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-4 text-xs"
          >
            <div className="flex items-center gap-2 border-b border-stone-100 dark:border-stone-800 pb-3">
              <Compass className="w-5 h-5 text-emerald-600" />
              <h2 className="font-extrabold text-sm text-stone-900 dark:text-stone-100">
                Farm Planning Parameters
              </h2>
            </div>

            {/* State & District */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-bold text-stone-500 uppercase tracking-wider block mb-1 text-[10px]">
                  State
                </label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-semibold"
                />
              </div>
              <div>
                <label className="font-bold text-stone-500 uppercase tracking-wider block mb-1 text-[10px]">
                  District
                </label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-semibold"
                />
              </div>
            </div>

            {/* Land Area */}
            <div>
              <label className="font-bold text-stone-500 uppercase tracking-wider block mb-1 text-[10px]">
                Land Area (Acres)
              </label>
              <input
                type="number"
                min="0.5"
                step="0.5"
                value={landArea}
                onChange={(e) => setLandArea(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-semibold"
              />
            </div>

            {/* Soil Type */}
            <div>
              <label className="font-bold text-stone-500 uppercase tracking-wider block mb-1 text-[10px]">
                Soil Type
              </label>
              <select
                value={soilType}
                onChange={(e) => setSoilType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-semibold"
              >
                <option value="Alluvial">Alluvial (दोमट)</option>
                <option value="Black">Black Cotton (काली मिट्टी)</option>
                <option value="Red / Laterite">Red / Laterite (लाल मिट्टी)</option>
                <option value="Sandy Loam">Sandy Loam (बलुई दोमट)</option>
                <option value="Clayey">Clayey (मटियार)</option>
              </select>
            </div>

            {/* Water Availability */}
            <div>
              <label className="font-bold text-stone-500 uppercase tracking-wider block mb-1 text-[10px]">
                Water Availability
              </label>
              <select
                value={waterAvailability}
                onChange={(e) => setWaterAvailability(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-semibold"
              >
                <option value="Tube well (Assured)">Tube well (Assured 24x7)</option>
                <option value="Canal Irrigation (Periodic)">Canal Irrigation (Periodic)</option>
                <option value="Rainfed (Monsoon Dependent)">Rainfed (Monsoon Dependent)</option>
                <option value="Drip / Sprinkler Micro-irrigation">Drip / Sprinkler Micro-irrigation</option>
              </select>
            </div>

            {/* Investment Budget */}
            <div>
              <label className="font-bold text-stone-500 uppercase tracking-wider block mb-1 text-[10px]">
                Target Investment Budget (₹)
              </label>
              <input
                type="number"
                step="5000"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-semibold"
              />
            </div>

            {/* Sowing Season */}
            <div>
              <label className="font-bold text-stone-500 uppercase tracking-wider block mb-1 text-[10px]">
                Sowing Season
              </label>
              <select
                value={season}
                onChange={(e) => setSeason(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-semibold"
              >
                <option value="Rabi (Winter)">Rabi (Winter • Oct - Apr)</option>
                <option value="Kharif (Monsoon)">Kharif (Monsoon • Jun - Nov)</option>
                <option value="Zaid (Summer)">Zaid (Summer • Mar - Jun)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={isPlanning}
              className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all disabled:opacity-50"
            >
              {isPlanning ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Synthesizing Market & Agro Models...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Recommended Crop Plan</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Results View (8 Cols) */}
        <div className="lg:col-span-8 space-y-5">
          {planResult && (
            <>
              {/* Best Recommended Crop Card */}
              <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-stone-100 dark:border-stone-800 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        Top Recommendation
                      </span>
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        {planResult.bestCrop.suitabilityScore}% Suitability Match
                      </span>
                    </div>
                    <h2 className="text-xl font-black text-stone-900 dark:text-stone-100 mt-1">
                      {planResult.bestCrop.name} ({planResult.bestCrop.hindiName})
                    </h2>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
                      Estimated Net Profit
                    </span>
                    <span className="text-2xl font-black text-emerald-700 dark:text-emerald-400">
                      ₹{planResult.bestCrop.estimatedProfit.toLocaleString()}
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-600 block">
                      ROI: {planResult.bestCrop.roiPercentage}
                    </span>
                  </div>
                </div>

                {/* Reason Pill */}
                <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                  <strong className="text-emerald-900 dark:text-emerald-300">Why this crop: </strong>
                  {planResult.bestCrop.reason}
                </div>

                {/* Key Financial & Agronomic Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-700">
                    <span className="text-[10px] text-stone-400 font-bold uppercase block">Investment</span>
                    <span className="font-extrabold text-stone-900 dark:text-stone-100 text-sm">
                      ₹{planResult.bestCrop.expectedInvestment.toLocaleString()}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-700">
                    <span className="text-[10px] text-stone-400 font-bold uppercase block">Est. Revenue</span>
                    <span className="font-extrabold text-stone-900 dark:text-stone-100 text-sm">
                      ₹{planResult.bestCrop.estimatedRevenue.toLocaleString()}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-700">
                    <span className="text-[10px] text-stone-400 font-bold uppercase block">Harvest Cycle</span>
                    <span className="font-extrabold text-stone-900 dark:text-stone-100 text-sm">
                      {planResult.bestCrop.harvestDuration}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-700">
                    <span className="text-[10px] text-stone-400 font-bold uppercase block">Risk Profile</span>
                    <span className="font-extrabold text-emerald-600 text-sm">
                      {planResult.bestCrop.riskLevel} Risk
                    </span>
                  </div>
                </div>

                {/* Fertilizer Application Schedule */}
                <div className="space-y-2">
                  <h3 className="font-bold text-xs uppercase tracking-wider text-stone-500">
                    Recommended Fertilizer Schedule
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-2 text-xs">
                    {planResult.bestCrop.fertilizerSchedule.map((f, i) => (
                      <div
                        key={i}
                        className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200 dark:border-stone-700"
                      >
                        <span className="font-bold text-emerald-700 dark:text-emerald-400 block text-[11px]">
                          {f.stage}
                        </span>
                        <p className="text-stone-600 dark:text-stone-300 mt-0.5">{f.recommendation}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Government Schemes Matching */}
                <div className="space-y-2 pt-2 border-t border-stone-100 dark:border-stone-800">
                  <h3 className="font-bold text-xs uppercase tracking-wider text-purple-700 dark:text-purple-400 flex items-center gap-1.5">
                    <Building2 className="w-4 h-4" />
                    <span>Eligible Subsidies & Benefits For This Crop</span>
                  </h3>
                  <ul className="space-y-1 text-xs text-stone-600 dark:text-stone-300">
                    {planResult.bestCrop.governmentSchemes.map((sch, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{sch}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Alternative Crops Comparison */}
              <div className="space-y-3">
                <h3 className="font-extrabold text-sm text-stone-900 dark:text-stone-100">
                  Alternative Crop Options
                </h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  {planResult.alternativeCrops.map((alt, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-black text-sm text-stone-900 dark:text-stone-100">
                          {alt.name} ({alt.hindiName})
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
                          {alt.suitabilityScore}% Match
                        </span>
                      </div>

                      <p className="text-stone-600 dark:text-stone-400 leading-relaxed">
                        {alt.keyAdvantage}
                      </p>

                      <div className="pt-2 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-[11px]">
                        <div>
                          <span className="text-stone-400 block">Est. Profit</span>
                          <span className="font-extrabold text-emerald-700 dark:text-emerald-400">
                            ₹{alt.estimatedProfit.toLocaleString()}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-stone-400 block">Duration</span>
                          <span className="font-bold text-stone-700 dark:text-stone-300">
                            {alt.harvestDuration}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
