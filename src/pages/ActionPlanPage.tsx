import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  Clock,
  RefreshCw,
  Filter,
  Calendar,
  AlertTriangle,
  Lightbulb,
  Check,
  ChevronRight,
  Droplets,
  Layers,
  ShieldAlert,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { useFarmData } from '../contexts/FarmDataContext';
import { ActionPlanTask } from '../types';

export const ActionPlanPage: React.FC = () => {
  const { t } = useLanguage();
  const { farmerProfile } = useAuth();
  const {
    actionPlans,
    loadingActionPlan,
    refreshActionPlan,
    toggleActionCompleted,
    setSelectedActionDetail,
  } = useFarmData();

  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [priorityFilter, setPriorityFilter] = useState<string>('All');

  const categories = ['All', 'Fertilizer', 'Irrigation', 'Pest Control', 'Soil Preparation', 'Harvest'];
  const priorities = ['All', 'High', 'Medium', 'Low'];

  const filteredTasks = actionPlans.filter((task) => {
    const taskCategory = (task.category ?? '').toLowerCase();
    const matchesCat = categoryFilter === 'All' || taskCategory.includes(categoryFilter.toLowerCase());
    const matchesPriority = priorityFilter === 'All' || task.priority === priorityFilter;
    return matchesCat && matchesPriority;
  });

  const completedCount = actionPlans.filter((t) => t.completed).length;
  const progressPct = Math.round((completedCount / (actionPlans.length || 1)) * 100);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-emerald-800 to-green-900 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-semibold text-emerald-100">
              Personalized Agronomy Engine • {farmerProfile.currentCrop}
            </span>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black">
              {t('ai_action_plan')} (दैनिक कार्य योजना)
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100 max-w-xl">
              KrishiMitra continuously tracks your crop growth stage ({farmerProfile.cropStage}), soil condition ({farmerProfile.soilType}), and weather to synthesize optimal field operations.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={refreshActionPlan}
              disabled={loadingActionPlan}
              className="px-4 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs font-extrabold flex items-center gap-2 shadow-lg transition-transform hover:scale-102 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loadingActionPlan ? 'animate-spin' : ''}`} />
              <span>Recalibrate with Weather</span>
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-5 pt-4 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-emerald-100">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <span className="font-bold whitespace-nowrap">Progress: {completedCount}/{actionPlans.length} Done</span>
            <div className="flex-1 bg-white/20 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-amber-400 h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="font-bold text-amber-300">{progressPct}%</span>
          </div>

          <span className="text-[11px] text-emerald-200">
            Completing tasks automatically updates your Farming History Log
          </span>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar py-1">
          <span className="text-stone-400 font-bold uppercase tracking-wider text-[10px] mr-1">
            Category:
          </span>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-colors ${
                categoryFilter === cat
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Priority Filter */}
        <div className="flex items-center gap-1.5">
          <span className="text-stone-400 font-bold uppercase tracking-wider text-[10px]">
            Priority:
          </span>
          {priorities.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPriorityFilter(p)}
              className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] transition-colors ${
                priorityFilter === p
                  ? 'bg-stone-800 text-white dark:bg-stone-100 dark:text-stone-900'
                  : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Task Cards List */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center text-xs text-stone-500 dark:text-stone-400">
            No action plan tasks match the selected category or priority filter.
          </div>
        ) : (
          filteredTasks.map((task) => (
          <div
            key={task.id}
            className={`p-5 rounded-3xl border transition-all ${
              task.completed
                ? 'bg-stone-50 dark:bg-stone-900/40 border-stone-200 dark:border-stone-800 opacity-70'
                : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 hover:border-emerald-300 dark:hover:border-emerald-800 shadow-xs'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-3.5 flex-1">
                {/* Complete Checkbox */}
                <button
                  type="button"
                  onClick={() => toggleActionCompleted(task.id)}
                  className={`mt-1 w-6 h-6 rounded-xl border-2 flex items-center justify-center transition-colors shrink-0 ${
                    task.completed
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'border-stone-300 dark:border-stone-600 hover:border-emerald-500'
                  }`}
                  aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
                >
                  {task.completed && <Check className="w-4 h-4 stroke-[3]" />}
                </button>

                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        task.priority === 'High'
                          ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                          : task.priority === 'Medium'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      }`}
                    >
                      {task.priority} Priority
                    </span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300">
                      {task.category || 'General'}
                    </span>
                    <span className="text-xs text-stone-400 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-emerald-600" /> {task.bestTimeToPerform || task.bestTime || 'As scheduled'}
                    </span>
                  </div>

                  <h3
                    className={`text-base font-extrabold ${
                      task.completed ? 'line-through text-stone-400' : 'text-stone-900 dark:text-stone-100'
                    }`}
                  >
                    {task.title}
                  </h3>

                  <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                    {task.shortSummary}
                  </p>

                  <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-stone-500">
                    <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                      <Sparkles className="w-3.5 h-3.5" /> {task.expectedBenefits}
                    </span>
                  </div>
                </div>
              </div>

              {/* View Details Button */}
              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                <button
                  type="button"
                  onClick={() => setSelectedActionDetail(task)}
                  className="px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 text-xs font-bold border border-emerald-200 dark:border-emerald-800 transition-colors flex items-center gap-1.5"
                >
                  <span>View Scientific Guidance</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))
        )}
      </div>
    </div>
  );
};
