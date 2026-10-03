import React, { useState } from 'react';
import {
  Receipt,
  Plus,
  IndianRupee,
  TrendingUp,
  PieChart as PieIcon,
  Calendar,
  Layers,
  Sparkles,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { useFarmData } from '../contexts/FarmDataContext';
import { ExpenseRecord } from '../types';

export const ExpenseTrackerPage: React.FC = () => {
  const { t } = useLanguage();
  const { farmerProfile } = useAuth();
  const { expenses, addExpenseRecord } = useFarmData();

  const [showAddModal, setShowAddModal] = useState(false);
  const [category, setCategory] = useState<ExpenseRecord['category']>('Fertilizers');
  const [amount, setAmount] = useState<number>(3000);
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');

  const totalExpense = expenses.reduce((sum, item) => sum + item.amount, 0);
  const estimatedRevenue = farmerProfile.landArea * 23 * 2465; // ~23 Qtl/Acre @ ₹2,465/Qtl
  const estimatedNetProfit = estimatedRevenue - totalExpense;

  // Category breakdown for Pie Chart
  const categoryTotals: Record<string, number> = {};
  expenses.forEach((item) => {
    categoryTotals[item.category] = (categoryTotals[item.category] || 0) + item.amount;
  });

  const chartData = Object.entries(categoryTotals).map(([name, value]) => ({
    name,
    value,
  }));

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'];

  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || amount <= 0) return;
    await addExpenseRecord({
      category,
      amount,
      date,
      notes: notes || `${category} purchase`,
    });
    setNotes('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-emerald-800 to-green-900 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-semibold text-emerald-100">
              Farm Accounting & Profit Tracker • {farmerProfile.landArea} Acres
            </span>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black">
              {t('expense_tracker')} (कृषि खर्च और आय हिसाब)
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100 max-w-xl">
              Track input expenses for seeds, fertilizers, machinery custom hire, and labour to calculate your real net profit per acre.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs font-extrabold flex items-center gap-2 shadow-lg transition-transform hover:scale-102 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add Farm Expense</span>
          </button>
        </div>
      </div>

      {/* Financial Health Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs">
          <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
            Total Input Expenses Logged
          </span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl sm:text-3xl font-black text-red-600 dark:text-red-400">
              ₹{totalExpense.toLocaleString()}
            </span>
          </div>
          <p className="text-[11px] text-stone-500 mt-1">
            ₹{Math.round(totalExpense / farmerProfile.landArea).toLocaleString()} / Acre
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs">
          <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
            Estimated Harvest Revenue
          </span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl sm:text-3xl font-black text-stone-900 dark:text-stone-100">
              ₹{estimatedRevenue.toLocaleString()}
            </span>
          </div>
          <p className="text-[11px] text-stone-500 mt-1">
            Based on 92 Qtl @ ₹2,465 Mandi Rate
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 shadow-xs">
          <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider block mb-1">
            Projected Net Farm Profit
          </span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl sm:text-3xl font-black text-emerald-700 dark:text-emerald-400">
              ₹{estimatedNetProfit.toLocaleString()}
            </span>
          </div>
          <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-1 font-semibold">
            Profit Margin: {Math.round((estimatedNetProfit / (estimatedRevenue || 1)) * 100)}%
          </p>
        </div>
      </div>

      {/* Main Breakdown: Chart (Left 5) + Expense Records Table (Right 7) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pie Chart Card (5 Cols) */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-stone-100 dark:border-stone-800 pb-3">
            <PieIcon className="w-5 h-5 text-emerald-600" />
            <h2 className="font-extrabold text-sm text-stone-900 dark:text-stone-100">
              Expense Breakdown by Category
            </h2>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {chartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: any) => [`₹${Number(value).toLocaleString()}`, 'Spent']}
                  contentStyle={{ borderRadius: '1rem', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expenses List Table (7 Cols) */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-3">
            <h2 className="font-extrabold text-sm text-stone-900 dark:text-stone-100">
              Logged Expense Transactions ({expenses.length})
            </h2>
          </div>

          <div className="space-y-2.5 max-h-80 overflow-y-auto custom-scrollbar text-xs">
            {expenses.map((exp) => (
              <div
                key={exp.id}
                className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200 dark:border-stone-700 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-stone-900 dark:text-stone-100">
                      {exp.category}
                    </span>
                    <span className="text-[10px] text-stone-400">{exp.date}</span>
                  </div>
                  <p className="text-stone-500 mt-0.5">{exp.notes}</p>
                </div>

                <span className="font-mono font-black text-sm text-red-600 dark:text-red-400 shrink-0">
                  ₹{exp.amount.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Expense Modal Dialog */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 w-full max-w-md shadow-2xl p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-3">
              <h3 className="font-extrabold text-base text-stone-900 dark:text-stone-100">
                Log New Farm Expense
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-stone-400 hover:text-stone-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveExpense} className="space-y-3">
              <div>
                <label className="font-bold text-stone-600 dark:text-stone-300 block mb-1">
                  Expense Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-semibold"
                >
                  <option value="Seeds">Seeds (बीज)</option>
                  <option value="Fertilizers">Fertilizers (उर्वरक/खाद)</option>
                  <option value="Pesticides">Pesticides / Insecticide (कीटनाशक)</option>
                  <option value="Machinery">Machinery Hire / Tractor (मशीनरी किराया)</option>
                  <option value="Labour">Labour Wages (मजदूरी)</option>
                  <option value="Fuel">Fuel / Diesel (डीजल/ईंधन)</option>
                  <option value="Irrigation">Irrigation / Tube-well (सिंचाई शुल्क)</option>
                  <option value="Other">Other Miscellaneous (अन्य)</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-stone-600 dark:text-stone-300 block mb-1">
                  Amount (₹)
                </label>
                <input
                  type="number"
                  min="10"
                  step="50"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-bold text-sm"
                />
              </div>

              <div>
                <label className="font-bold text-stone-600 dark:text-stone-300 block mb-1">
                  Date of Purchase
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-semibold"
                />
              </div>

              <div>
                <label className="font-bold text-stone-600 dark:text-stone-300 block mb-1">
                  Notes / Description
                </label>
                <input
                  type="text"
                  placeholder="e.g. 2 bags Urea from Samrala cooperative"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md shadow-emerald-600/30"
                >
                  Save & Log to History
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
