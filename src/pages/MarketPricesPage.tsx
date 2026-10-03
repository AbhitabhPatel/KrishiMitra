import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  BarChart3,
  Calendar,
  Building2,
  Calculator,
  IndianRupee,
  HelpCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import {
  fetchMandiPrices,
  fetchPriceTrendData,
  type MandiPriceRecord,
  type HistoricalPricePoint,
} from '../services/market';

export const MarketPricesPage: React.FC = () => {
  const { t } = useLanguage();
  const { farmerProfile } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCommodity, setSelectedCommodity] = useState('Wheat');
  const [calculateQuantity, setCalculateQuantity] = useState<number>(80); // 80 quintals


  const [prices, setPrices] = useState<MandiPriceRecord[]>([]);
  const [trendData, setTrendData] = useState<HistoricalPricePoint[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;

    setIsLoading(true);
    setLoadError('');

    fetchMandiPrices(searchQuery)
      .then((data) => {
        if (active) setPrices(data);
      })
      .catch((error) => {
        console.error('Failed to load market prices:', error);
        if (active) {
          setPrices([]);
          setLoadError('Unable to load market prices.');
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [searchQuery]);

  useEffect(() => {
    let active = true;

    fetchPriceTrendData(selectedCommodity)
      .then((data) => {
        if (active) setTrendData(data);
      })
      .catch((error) => {
        console.error('Failed to load price trends:', error);
        if (active) setTrendData([]);
      });

    return () => {
      active = false;
    };
  }, [selectedCommodity]);

  const filteredPrices = prices;

  const activeMandiItem =
    prices.find(
      (item) =>
        item.cropName.toLowerCase().includes(selectedCommodity.toLowerCase())
    ) ?? prices[0];

  const estimatedTotalEarning =
    calculateQuantity * (activeMandiItem?.pricePerQuintal ?? 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-emerald-800 to-green-900 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-semibold text-emerald-100">
              Agmarknet APMC Mandi Live Feed • Daily Updates
            </span>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black">
              {t('market_prices')} (मंडी भाव और बिक्री सलाह)
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100 max-w-xl">
              Track live wholesale market rates across Punjab, Haryana, and major agricultural centers. Compare against official Government MSP and find the optimal time to sell.
            </p>
          </div>
        </div>
      </div>

  {/* Top 2-Column: Price Trend Chart (Left 8) + Best Time to Sell AI Card (Right 4) */ }
  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
    {/* Trend Chart (8 Cols) */}
    <div className="lg:col-span-8 p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 dark:border-stone-800 pb-3">
        <div>
          <h2 className="text-base font-extrabold text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-emerald-600" />
            <span>Recorded Price Trend: {selectedCommodity}</span>
          </h2>
          <p className="text-xs text-stone-500">
            Historical recorded prices (₹/Qtl)
          </p>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {['Wheat', 'Paddy', 'Cotton', 'Mustard'].map((comm) => (
            <button
              key={comm}
              type="button"
              onClick={() => setSelectedCommodity(comm)}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-colors ${selectedCommodity === comm
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-200'
                }`}
            >
              {comm}
            </button>
          ))}
        </div>
      </div>

      {/* Recharts Container */}
      <div className="h-64 sm:h-72 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} />
            <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11 }} />
            <Tooltip
              formatter={(value: any) => [`₹${value}`, 'Price / Qtl']}
              contentStyle={{ borderRadius: '1rem', fontSize: '12px' }}
            />
            <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
            <Line
              type="monotone"
              dataKey="price"
              name="Price / Qtl"
              stroke="#059669"
              strokeWidth={2}
              dot
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>

    {/* Right 4 Cols: AI Best Time to Sell Advice + Value Calculator */}
    <div className="lg:col-span-4 space-y-4">
      {/* Best Time to Sell Card */}
      <div className="p-5 rounded-3xl bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/30 border border-emerald-200 dark:border-emerald-800 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-emerald-900 dark:text-emerald-300 font-extrabold text-sm">
          <Sparkles className="w-4 h-4 text-emerald-600" />
          <h3>AI Selling Strategy: {selectedCommodity}</h3>
        </div>

        <div className="p-3 rounded-2xl bg-white dark:bg-stone-900/80 border border-emerald-200 dark:border-emerald-800/60 text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
          <strong className="text-emerald-800 dark:text-emerald-300 block mb-1">
            Recommendation: Hold partial stock until mid-April
          </strong>
          Flour millers and private traders are paying a ₹180/Qtl premium over MSP due to robust domestic processing demand. Selling 40% at harvest to cover costs and storing 60% for 60-90 days yields optimal net returns.
        </div>

        <div className="text-[11px] text-stone-500 flex items-center justify-between">
          <span>Nearby APMC: Khanna (28 km)</span>
          <span className="font-bold text-emerald-700 dark:text-emerald-400">High Trader Demand</span>
        </div>
      </div>

      {/* Revenue Calculator Card */}
      <div className="p-5 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-3 text-xs">
        <div className="flex items-center gap-2 font-extrabold text-sm text-stone-900 dark:text-stone-100">
          <Calculator className="w-4 h-4 text-emerald-600" />
          <h3>Estimated Produce Value</h3>
        </div>

        <div>
          <label className="text-stone-500 font-bold uppercase text-[10px] block mb-1">
            Your Quantity (Quintals / 100 kg)
          </label>
          <input
            type="number"
            value={calculateQuantity}
            onChange={(e) => setCalculateQuantity(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-bold"
          />
        </div>

        <div className="p-3 rounded-2xl bg-stone-50 dark:bg-stone-800/50 flex items-center justify-between">
          <div>
            <span className="text-stone-400 block text-[10px]">Expected Total Value</span>
            <span className="text-xl font-black text-emerald-700 dark:text-emerald-400">
              ₹{estimatedTotalEarning.toLocaleString()}
            </span>
          </div>
          <span className="text-[10px] text-stone-500">
            @ ₹{activeMandiItem?.pricePerQuintal ?? 0}/Qtl
          </span>
        </div>
      </div>
    </div>
  </div>


  {/* Mandi Bhav Live Table */ }
  <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-4">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <h3 className="font-extrabold text-base text-stone-900 dark:text-stone-100">
          Live Mandi Price Board (दैनिक मंडी भाव सूची)
        </h3>
        <p className="text-xs text-stone-500">
          Recorded market prices from your database
        </p>
      </div>

      <div className="relative w-full sm:w-64">
        <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search commodity or mandi..."
          className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>
    </div>

    <div className="overflow-x-auto custom-scrollbar">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-stone-200 dark:border-stone-800 text-[10px] font-bold text-stone-400 uppercase tracking-wider">
            <th className="py-3 px-3">Commodity</th>
            <th className="py-3 px-3">Market / Mandi</th>
            <th className="py-3 px-3">District, State</th>
            <th className="py-3 px-3 font-extrabold text-emerald-800 dark:text-emerald-400">
              Price (₹/Qtl)
            </th>
            <th className="py-3 px-3">Observed Date</th>
            <th className="py-3 px-3">Source</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
          {isLoading ? (
            <tr>
              <td colSpan={6} className="py-6 text-center text-stone-500">
                Loading market prices...
              </td>
            </tr>
          ) : loadError ? (
            <tr>
              <td colSpan={6} className="py-6 text-center text-red-500">
                {loadError}
              </td>
            </tr>
          ) : filteredPrices.length === 0 ? (
            <tr>
              <td colSpan={6} className="py-6 text-center text-stone-500">
                No market price records found.
              </td>
            </tr>
          ) : (
            filteredPrices.map((item) => (
              <tr
                key={item.id}
                className="hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20 transition-colors"
              >
                <td className="py-3 px-3 font-bold text-stone-900 dark:text-stone-100">
                  {item.cropName}
                </td>

                <td className="py-3 px-3 font-semibold text-stone-700 dark:text-stone-300">
                  {item.marketName}
                </td>

                <td className="py-3 px-3 text-stone-500">
                  {[item.district, item.state].filter(Boolean).join(', ') || '—'}
                </td>

                <td className="py-3 px-3 font-mono font-black text-emerald-700 dark:text-emerald-400 text-sm">
                  ₹{Number(item.pricePerQuintal).toLocaleString('en-IN')}
                </td>

                <td className="py-3 px-3 text-stone-500">
                  {new Date(item.observedAt).toLocaleDateString('en-IN')}
                </td>

                <td className="py-3 px-3 text-stone-500">
                  {item.source ?? '—'}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  </div>
  </div>
  );
};