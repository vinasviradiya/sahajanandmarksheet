import React, { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Sparkles,
  PlusCircle,
  AlertTriangle,
  Cpu,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { computeExamCountdown } from '../../lib/countdown';
import {
  activeRecommendationEngine,
  analyzeSubjectGaps,
  type SmartGoalSuggestion,
} from '../../lib/smartPlanner';
import { createDailyGoal } from '../../lib/dataService';
import type { StudentOutletContext } from './StudentShell';

export const SmartPlannerPage: React.FC = () => {
  const { user, profile } = useAuth();
  const {
    subjects,
    chapters,
    examSettings,
    marksheet,
    dailyGoals,
    chapterProgress,
    testResults,
    refresh,
  } = useOutletContext<StudentOutletContext>();

  const [suggestions, setSuggestions] = useState<SmartGoalSuggestion[]>([]);
  const [customDurations, setCustomDurations] = useState<Record<string, number>>({});
  const [addedKeys, setAddedKeys] = useState<Set<string>>(new Set());
  const [loadingGen, setLoadingGen] = useState(false);

  const today = new Date().toISOString().slice(0, 10);
  const todaysGoals = useMemo(
    () => dailyGoals.filter((g) => g.assigned_date === today),
    [dailyGoals, today]
  );

  const prevCompletedCount = dailyGoals.filter((g) => g.is_completed).length;
  const previousCompletionRate =
    dailyGoals.length > 0 ? Math.round((prevCompletedCount / dailyGoals.length) * 100) : 75;

  const countdown = computeExamCountdown(examSettings?.exam_datetime);
  const remainingExamDays = countdown.isConfigured && !countdown.isCompleted ? countdown.days : null;

  const plannerInput = useMemo(
    () => ({
      targetPercentage: marksheet?.target_percentage ?? 85,
      targetItems: marksheet?.items ?? [],
      subjects,
      chapters,
      chapterProgress,
      testResults,
      existingGoalsToday: todaysGoals,
      previousCompletionRate,
      remainingExamDays,
      dailyStudyMinutes: profile?.daily_study_minutes ?? 180,
    }),
    [
      marksheet,
      subjects,
      chapters,
      chapterProgress,
      testResults,
      todaysGoals,
      previousCompletionRate,
      remainingExamDays,
      profile?.daily_study_minutes,
    ]
  );

  const weakInsights = useMemo(() => analyzeSubjectGaps(plannerInput), [plannerInput]);

  const generateSuggestions = async () => {
    setLoadingGen(true);
    try {
      const list = await activeRecommendationEngine.generate(plannerInput);
      setSuggestions(list);
    } finally {
      setLoadingGen(false);
    }
  };

  useEffect(() => {
    if (subjects.length > 0) {
      generateSuggestions();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjects.length, todaysGoals.length, testResults.length, chapterProgress.length]);

  const handleAddToDailyGoals = async (s: SmartGoalSuggestion) => {
    if (!user) return;
    const duration = customDurations[s.key] ?? s.study_duration_minutes;
    await createDailyGoal({
      student_id: user.id,
      subject_id: s.subject_id,
      chapter_id: s.chapter_id,
      task_description: s.task_description,
      study_duration_minutes: duration,
      priority: s.priority,
      assigned_date: today,
      goal_category: 'smart_suggested',
      approval_status: 'approved',
      suggestion_reason: s.suggestion_reason,
      created_by: user.id,
    });
    setAddedKeys((prev) => new Set(prev).add(s.key));
    await refresh();
  };

  return (
    <div className="space-y-6">
      {/* Engine Status Banner */}
      <div className="card-surface p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-navy-50 to-emerald-50/50">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-academy-navy px-3 py-1 text-[11px] font-bold uppercase text-white">
            <Cpu className="h-3.5 w-3.5 text-emerald-300" />
            {activeRecommendationEngine.label}
          </span>
          <h2 className="mt-2 text-xl font-extrabold text-academy-navy">
            Smart Study Goal Recommendations
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Calculated from your target percentage, latest test scores, weak subjects, syllabus
            backlog, daily study availability ({profile?.daily_study_minutes ?? 180} mins/day), and
            existing teacher tasks (zero duplicates).
          </p>
        </div>

        <button
          type="button"
          onClick={generateSuggestions}
          disabled={loadingGen}
          className="btn-primary"
        >
          <Sparkles className="h-4 w-4" />
          {loadingGen ? 'Analyzing...' : 'Refresh Recommendations'}
        </button>
      </div>

      {/* Weak Subjects Diagnostics */}
      <div className="card-surface p-5 sm:p-6">
        <h3 className="text-base font-extrabold text-academy-navy flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          Subject Gap & Readiness Analysis
        </h3>
        {weakInsights.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            Subject diagnostics appear once Admin configures your Standard 10 subjects.
          </p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {weakInsights.map((ins) => (
              <div
                key={ins.subject_id}
                className={`rounded-2xl border p-4 ${
                  ins.severity === 'critical'
                    ? 'border-rose-200 bg-rose-50/50'
                    : ins.severity === 'moderate'
                    ? 'border-amber-200 bg-amber-50/50'
                    : 'border-emerald-200 bg-emerald-50/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <p className="font-bold text-academy-navy">{ins.subject_name}</p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      ins.severity === 'critical'
                        ? 'bg-rose-100 text-rose-700'
                        : ins.severity === 'moderate'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-academy-emerald'
                    }`}
                  >
                    {ins.severity.replace('_', ' ')}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-slate-700">
                  <div>Target: {ins.targetPercent}%</div>
                  <div>
                    Latest Test:{' '}
                    {ins.latestPercent !== null ? `${ins.latestPercent}%` : 'No test yet'}
                  </div>
                  <div>Pending Chaps: {ins.pendingChapters}</div>
                  <div>Revision Req: {ins.revisionChapters}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Generated Suggestions */}
      <div className="card-surface p-5 sm:p-6 space-y-4">
        <h3 className="text-lg font-extrabold text-academy-navy">
          Personalized Study Suggestions for Today
        </h3>

        {suggestions.length === 0 ? (
          <p className="text-sm text-slate-500">
            No extra suggestions needed right now — either your daily study budget is already filled
            with Teacher/Personal tasks, or subjects/chapters are not configured yet.
          </p>
        ) : (
          <div className="space-y-3">
            {suggestions.map((s) => {
              const isAdded = addedKeys.has(s.key);
              const durVal = customDurations[s.key] ?? s.study_duration_minutes;
              return (
                <div
                  key={s.key}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 p-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-navy-50 px-2.5 py-0.5 text-xs font-bold text-academy-navy">
                        {s.subject_name}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          s.priority === 'high'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {s.priority} priority
                      </span>
                    </div>
                    <p className="font-bold text-slate-900">{s.task_description}</p>
                    <p className="text-xs text-slate-600">{s.suggestion_reason}</p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="flex items-center gap-1.5 text-xs text-slate-600">
                      <Clock className="h-3.5 w-3.5" />
                      <input
                        type="number"
                        min={15}
                        max={180}
                        step={5}
                        value={durVal}
                        onChange={(e) =>
                          setCustomDurations((prev) => ({
                            ...prev,
                            [s.key]: Number(e.target.value) || 30,
                          }))
                        }
                        className="w-16 rounded-lg border border-slate-300 px-2 py-1 text-xs font-bold"
                      />
                      <span>mins</span>
                    </div>

                    <button
                      type="button"
                      disabled={isAdded}
                      onClick={() => handleAddToDailyGoals(s)}
                      className={isAdded ? 'btn-outline text-xs' : 'btn-green text-xs'}
                    >
                      {isAdded ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-academy-green" />
                          Added to Today
                        </>
                      ) : (
                        <>
                          <PlusCircle className="h-3.5 w-3.5" />
                          Accept Goal
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
