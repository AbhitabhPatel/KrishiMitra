import React from 'react';
import {
  X,
  Sparkles,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Lightbulb,
  CalendarCheck,
  Volume2,
  Share2,
} from 'lucide-react';
import { ActionPlanTask } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { speechService } from '../services/speech';

interface ActionPlanModalProps {
  task: ActionPlanTask | null;
  onClose: () => void;
  onToggleComplete: (id: string) => void;
}

export const ActionPlanModal: React.FC<ActionPlanModalProps> = ({
  task,
  onClose,
  onToggleComplete,
}) => {
  const { language } = useLanguage();
  if (!task) return null;

  const priorityColor =
    task.priority === 'High'
      ? 'bg-red-100 text-red-800 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-900'
      : task.priority === 'Medium'
      ? 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900'
      : 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900';

  const handleSpeakDetails = () => {
  const steps = task.stepByStepGuidance ?? task.stepByStepGuide ?? task.stepByStepInstructions ?? [];

  const speechText = [
    task.title,
    task.shortSummary,
    `Why AI recommended: ${task.whySuggested ?? task.reason ?? 'No reason provided.'}`,
    steps.length > 0
      ? `Step 1: ${steps.join('. Step ')}`
      : 'No step-by-step guidance available.',
  ].join('. ');

  speechService.speak(speechText, language);
};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-stone-100 dark:border-stone-800 flex items-start justify-between bg-stone-50/70 dark:bg-stone-950/30">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${priorityColor}`}>
                {task.priority} Priority
              </span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-stone-200/70 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
                {task.category || 'General'}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-stone-900 dark:text-stone-100">
              {task.title}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleSpeakDetails}
              className="p-2 rounded-xl text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800"
              title="Listen to details"
            >
              <Volume2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Modal Content */}
        <div className="p-6 overflow-y-auto space-y-5 custom-scrollbar text-xs">
          {/* Quick Summary Pill */}
          <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/80 text-emerald-900 dark:text-emerald-200 font-medium leading-relaxed">
            {task.shortSummary}
          </div>

          {/* Section 1: Why AI Suggested This */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-stone-900 dark:text-stone-100 font-bold text-sm">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <h3>Why KrishiMitra AI Suggested This</h3>
            </div>
            <p className="text-stone-700 dark:text-stone-300 leading-relaxed pl-5">
              {task.whySuggested ?? task.reason ?? 'No additional explanation available.'}
            </p>
          </div>

          {/* Section 2: Scientific Explanation */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-stone-900 dark:text-stone-100 font-bold text-sm">
              <Lightbulb className="w-4 h-4 text-amber-500" />
              <h3>Scientific & Agronomic Explanation</h3>
            </div>
            <p className="text-stone-700 dark:text-stone-300 leading-relaxed pl-5">
              {task.scientificExplanation}
            </p>
          </div>

          {/* Section 3: Recommended Action & Best Timing */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-700">
              <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block mb-1">
                Recommended Action
              </span>
              <p className="font-semibold text-stone-900 dark:text-stone-100">
                {task.recommendedAction}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-700">
              <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-emerald-600" /> Best Time to Perform
              </span>
              <p className="font-semibold text-stone-900 dark:text-stone-100">
                {task.bestTimeToPerform || task.bestTime || 'As scheduled'}
              </p>
            </div>
          </div>

          {/* Section 4: Step by Step Guidance */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-stone-900 dark:text-stone-100 font-bold text-sm">
              <CalendarCheck className="w-4 h-4 text-emerald-600" />
              <h3>Step-by-Step Field Execution</h3>
            </div>
            <div className="space-y-2 pl-5">
              {(task.stepByStepGuidance ?? task.stepByStepGuide ?? task.stepByStepInstructions ?? []).map((step, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-stone-700 dark:text-stone-300">
                  <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Section 5: Expected Benefits vs Risk if Ignored */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60">
              <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider block mb-1">
                Expected Benefits
              </span>
              <p className="text-stone-700 dark:text-stone-300 leading-relaxed">
                {task.expectedBenefits}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-red-50/60 dark:bg-red-950/20 border border-red-200 dark:border-red-800/60">
              <span className="text-[11px] font-bold text-red-800 dark:text-red-300 uppercase tracking-wider block mb-1 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 text-red-600" /> Risk If Ignored
              </span>
              <p className="text-stone-700 dark:text-stone-300 leading-relaxed">
                {task.riskIfIgnored || task.estimatedRiskIfIgnored || 'Follow guidance to avoid yield impact.'}
              </p>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/40 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-800 font-semibold text-xs"
          >
            Close
          </button>

          <button
            type="button"
            onClick={() => {
              onToggleComplete(task.id);
              onClose();
            }}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 shadow-md transition-colors ${
              task.completed
                ? 'bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-300'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{task.completed ? 'Mark as Incomplete' : 'Mark as Done & Log to Farm History'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
