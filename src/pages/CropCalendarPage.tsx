import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  CheckCircle2,
  Sparkles,
  ChevronRight,
  Droplets,
  Layers,
  Sun,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { useFarmData } from '../contexts/FarmDataContext';

interface CropStageMilestone {
  dayRange: string;
  stageName: string;
  hindiName: string;
  description: string;
  fertilizerAction: string;
  irrigationAction: string;
  isPast: boolean;
  isCurrent: boolean;
  isUpcoming: boolean;
}

export const CropCalendarPage: React.FC = () => {
  const { t } = useLanguage();
  const { farmerProfile } = useAuth();

  const {
    calendarTasks,
    addCalendarTask,
    toggleCalendarTask,
    toggleTaskReminder,
  } = useFarmData();

  const [taskName, setTaskName] = useState('');
  const [taskStage, setTaskStage] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskCategory, setTaskCategory] = useState('Irrigation');
  const [taskNotes, setTaskNotes] = useState('');
  const [taskReminder, setTaskReminder] = useState(false);
  const [taskError, setTaskError] = useState('');

  const handleAddCalendarTask = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setTaskError('');

    try {
      await addCalendarTask({
        crop: farmerProfile.currentCrop || 'General',
        taskName: taskName.trim(),
        stage: taskStage.trim() || 'General',
        dueDate: taskDueDate,
        completed: false,
        reminderEnabled: taskReminder,
        category: taskCategory,
        notes: taskNotes.trim(),
      });

      setTaskName('');
      setTaskStage('');
      setTaskDueDate('');
      setTaskCategory('Irrigation');
      setTaskNotes('');
      setTaskReminder(false);
    } catch (error) {
      console.error('Failed to add calendar task:', error);
      setTaskError(
        error instanceof Error ? error.message : 'Failed to add task'
      );
    }
  };

  const [selectedSeason, setSelectedSeason] = useState('Rabi');

  const wheatMilestones: CropStageMilestone[] = [
    {
      dayRange: 'Day 1 - 7',
      stageName: 'Seed Germination & Emergence',
      hindiName: 'अंकुरण अवस्था',
      description: 'Radicle and coleoptile emerge from soil. Seedling establishes root system.',
      fertilizerAction: 'Basal application: DAP 55 kg + MOP 20 kg + Zinc 10 kg applied at drilling.',
      irrigationAction: 'Pre-sowing (Rauni) irrigation moisture is consumed.',
      isPast: true,
      isCurrent: false,
      isUpcoming: false,
    },
    {
      dayRange: 'Day 20 - 25',
      stageName: 'Crown Root Initiation (CRI)',
      hindiName: 'सीआरआई / जड़ विकास',
      description: 'Primary crown roots develop ~2 cm below soil surface. The single most critical yield determining stage.',
      fertilizerAction: 'Top dress 1st dose of Urea (35 kg/acre) just prior to irrigation.',
      irrigationAction: 'CRITICAL: First light irrigation must be applied. Delay drops tiller count by 25%.',
      isPast: false,
      isCurrent: true,
      isUpcoming: false,
    },
    {
      dayRange: 'Day 40 - 45',
      stageName: 'Active Tillering',
      hindiName: 'कल्ले फूटना',
      description: 'Lateral productive shoots (tillers) emerge from axillary buds.',
      fertilizerAction: 'Top dress 2nd dose of Urea (35 kg/acre) and spray herbicide for Phalaris minor.',
      irrigationAction: 'Apply second irrigation to sustain vigorous vegetative shoots.',
      isPast: false,
      isCurrent: false,
      isUpcoming: true,
    },
    {
      dayRange: 'Day 65 - 75',
      stageName: 'Jointing & Stem Elongation',
      hindiName: 'गांठें बनना',
      description: 'Nodes become visible above soil line. Flag leaf starts unfolding.',
      fertilizerAction: 'Foliar spray of 19:19:19 @ 1 kg/acre for micronutrient balance.',
      irrigationAction: 'Apply third irrigation if rainfall is deficient.',
      isPast: false,
      isCurrent: false,
      isUpcoming: true,
    },
    {
      dayRange: 'Day 90 - 100',
      stageName: 'Booting & Heading (Ear emergence)',
      hindiName: 'बाली निकलना',
      description: 'Wheat ear heads emerge through flag leaf sheath. Anthesis/pollination occurs.',
      fertilizerAction: 'Foliar spray 00:52:34 (MKP) @ 1.5 kg/acre to strengthen earhead length.',
      irrigationAction: 'Fourth irrigation is essential. Water stress causes empty florets.',
      isPast: false,
      isCurrent: false,
      isUpcoming: true,
    },
    {
      dayRange: 'Day 115 - 125',
      stageName: 'Grain Filling (Milky / Dough stage)',
      hindiName: 'दाना भराव',
      description: 'Starch accumulates in kernels. Terminal heat stress monitoring is vital.',
      fertilizerAction: 'Potassium Nitrate (13:00:45) spray to protect against early heat waves.',
      irrigationAction: 'Light irrigation on calm windless days to prevent lodging (falling).',
      isPast: false,
      isCurrent: false,
      isUpcoming: true,
    },
    {
      dayRange: 'Day 140 - 150',
      stageName: 'Physiological Maturity & Harvest',
      hindiName: 'परिपक्वता एवं कटाई',
      description: 'Peduncle turns golden brown, grain moisture drops below 14% for storage.',
      fertilizerAction: 'No chemical applications. Prepare combine harvester equipment.',
      irrigationAction: 'Completely terminate all irrigation 15 days before harvest.',
      isPast: false,
      isCurrent: false,
      isUpcoming: true,
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-emerald-800 to-green-900 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-semibold text-emerald-100">
              Phenological Stage Tracker • Sown Crop: {farmerProfile.currentCrop}
            </span>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black">
              {t('crop_calendar')} (फसल विकास कैलेंडर)
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100 max-w-xl">
              Day-by-day developmental timeline for your crop. Never miss a critical irrigation window or fertilizer top-dressing milestone.
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-white/10 border border-white/20 text-right">
            <span className="text-[10px] uppercase font-bold text-emerald-200 block">
              Current Crop Age
            </span>
            <span className="text-xl font-black text-amber-300">Day 23 of 145</span>
            <span className="text-[10px] text-emerald-100 block">Stage: CRI</span>
          </div>
        </div>
      </div>

      {/* Season Selection Pills */}
      <div className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-emerald-600" />
          <span className="font-extrabold text-stone-900 dark:text-stone-100">
            Active Season:
          </span>
          {['Rabi (Winter)', 'Kharif (Monsoon)', 'Zaid (Summer)'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSelectedSeason(s.split(' ')[0])}
              className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${selectedSeason === s.split(' ')[0]
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-200'
                }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>


      {/* Custom Calendar Tasks */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-extrabold text-stone-900 dark:text-stone-100">
            My Calendar Tasks
          </h2>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Add and track your own farming activities.
          </p>
        </div>

        <form
          onSubmit={handleAddCalendarTask}
          className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-4"
        >
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block text-xs font-bold text-stone-700 dark:text-stone-300">
              Task Name
              <input
                type="text"
                required
                value={taskName}
                onChange={(e) => setTaskName(e.target.value)}
                placeholder="e.g. Apply fertilizer"
                className="mt-1 w-full rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 p-3 text-sm"
              />
            </label>

            <label className="block text-xs font-bold text-stone-700 dark:text-stone-300">
              Due Date
              <input
                type="date"
                required
                value={taskDueDate}
                onChange={(e) => setTaskDueDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 p-3 text-sm"
              />
            </label>

            <label className="block text-xs font-bold text-stone-700 dark:text-stone-300">
              Crop Stage
              <input
                type="text"
                value={taskStage}
                onChange={(e) => setTaskStage(e.target.value)}
                placeholder="e.g. Crown Root Initiation"
                className="mt-1 w-full rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 p-3 text-sm"
              />
            </label>

            <label className="block text-xs font-bold text-stone-700 dark:text-stone-300">
              Category
              <select
                value={taskCategory}
                onChange={(e) => setTaskCategory(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 p-3 text-sm"
              >
                <option value="Irrigation">Irrigation</option>
                <option value="Fertilizer">Fertilizer</option>
                <option value="Pest Control">Pest Control</option>
                <option value="Weeding">Weeding</option>
                <option value="Harvesting">Harvesting</option>
                <option value="General">General</option>
              </select>
            </label>
          </div>

          <label className="block text-xs font-bold text-stone-700 dark:text-stone-300">
            Notes
            <textarea
              value={taskNotes}
              onChange={(e) => setTaskNotes(e.target.value)}
              placeholder="Additional details..."
              rows={2}
              className="mt-1 w-full rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 p-3 text-sm"
            />
          </label>

          <label className="flex items-center gap-2 text-xs font-semibold text-stone-700 dark:text-stone-300">
            <input
              type="checkbox"
              checked={taskReminder}
              onChange={(e) => setTaskReminder(e.target.checked)}
              className="accent-emerald-600"
            />
            Enable reminder
          </label>

          {taskError && (
            <p className="text-sm text-red-600">{taskError}</p>
          )}

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold"
          >
            + Add Calendar Task
          </button>
        </form>

        <div className="space-y-3">
          {calendarTasks.length === 0 ? (
            <p className="p-4 rounded-xl bg-stone-50 dark:bg-stone-900 text-sm text-stone-500">
              No custom tasks added yet.
            </p>
          ) : (
            calendarTasks.map((task) => (
              <div
                key={task.id}
                className="p-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <h3
                    className={`font-bold text-sm ${task.completed
                        ? 'line-through text-stone-400'
                        : 'text-stone-900 dark:text-stone-100'
                      }`}
                  >
                    {task.taskName}
                  </h3>
                  <p className="text-xs text-stone-500 mt-1">
                    {task.crop} · {task.stage} · {task.category}
                  </p>
                  <p className="text-xs text-stone-500 mt-1">
                    Due: {task.dueDate}
                  </p>
                  {task.notes && (
                    <p className="text-xs text-stone-500 mt-1">
                      {task.notes}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void toggleCalendarTask(task.id)}
                    className="px-3 py-2 rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold"
                  >
                    {task.completed ? 'Completed' : 'Mark Complete'}
                  </button>

                  <button
                    type="button"
                    onClick={() => void toggleTaskReminder(task.id)}
                    className="px-3 py-2 rounded-lg bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs font-bold"
                  >
                    {task.reminderEnabled ? 'Reminder On' : 'Reminder Off'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>


      {/* Milestones Stepper List */}
      <div className="space-y-4">
        {wheatMilestones.map((milestone, idx) => (
          <div
            key={idx}
            className={`p-5 rounded-3xl border transition-all ${milestone.isCurrent
              ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-700 shadow-md ring-2 ring-emerald-500/20'
              : milestone.isPast
                ? 'bg-stone-50 dark:bg-stone-900/40 border-stone-200 dark:border-stone-800 opacity-80'
                : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 shadow-xs'
              }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-stone-100 dark:border-stone-800 pb-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-2xl flex items-center justify-center font-black text-xs ${milestone.isCurrent
                    ? 'bg-emerald-600 text-white shadow-md'
                    : milestone.isPast
                      ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                      : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400'
                    }`}
                >
                  {milestone.isPast ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : idx + 1}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-stone-400">
                      {milestone.dayRange}
                    </span>
                    {milestone.isCurrent && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold animate-pulse">
                        CURRENT ACTIVE STAGE
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-extrabold text-stone-900 dark:text-stone-100">
                    {milestone.stageName} ({milestone.hindiName})
                  </h3>
                </div>
              </div>
            </div>

            <p className="text-xs text-stone-600 dark:text-stone-300 mt-2 leading-relaxed">
              {milestone.description}
            </p>

            {/* Actions Grid */}
            <div className="grid sm:grid-cols-2 gap-3 mt-3 text-xs">
              <div className="p-3 rounded-2xl bg-white dark:bg-stone-800/80 border border-stone-100 dark:border-stone-700">
                <span className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 text-[11px] mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> Fertilizer & Nutrition Action:
                </span>
                <p className="text-stone-600 dark:text-stone-300">{milestone.fertilizerAction}</p>
              </div>

              <div className="p-3 rounded-2xl bg-white dark:bg-stone-800/80 border border-stone-100 dark:border-stone-700">
                <span className="font-bold text-sky-800 dark:text-sky-300 flex items-center gap-1.5 text-[11px] mb-1">
                  <Droplets className="w-3.5 h-3.5 text-sky-600" /> Irrigation & Moisture Action:
                </span>
                <p className="text-stone-600 dark:text-stone-300">{milestone.irrigationAction}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
