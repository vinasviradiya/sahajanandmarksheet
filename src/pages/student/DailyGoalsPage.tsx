import React, { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  CheckSquare,
  Plus,
  Clock,
  Trash2,
  Edit3,
  Download,
  CheckCircle2,
  Circle,
  Sparkles,
  UserCheck,
  User,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
  createDailyGoal,
  deleteDailyGoal,
  updateDailyGoal,
  updateStudentStreakOnGoalComplete,
} from '../../lib/dataService';
import { downloadDailyStudyReportPdf } from '../../lib/pdfGenerator';
import type { DailyGoal, GoalCategory, GoalPriority } from '../../types/database';
import type { StudentOutletContext } from './StudentShell';

const CATEGORY_META: Record<GoalCategory, { label: string; badge: string; icon: React.FC<{ className?: string }> }> = {
  teacher_assigned: {
    label: 'Teacher Assigned',
    badge: 'bg-navy-50 text-academy-navy border border-navy-200',
    icon: UserCheck,
  },
  smart_suggested: {
    label: 'Smart Suggested',
    badge: 'bg-emerald-50 text-academy-emerald border border-emerald-200',
    icon: Sparkles,
  },
  student_personal: {
    label: 'Student Personal Goal',
    badge: 'bg-slate-100 text-slate-700 border border-slate-200',
    icon: User,
  },
};

export const DailyGoalsPage: React.FC = () => {
  const { user, profile } = useAuth();
  const { subjects, chapters, dailyGoals, refresh } = useOutletContext<StudentOutletContext>();

  const today = new Date().toISOString().slice(0, 10);
  const [tab, setTab] = useState<'today' | 'pending' | 'history' | 'weekly'>('today');

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [subjectId, setSubjectId] = useState<string>('');
  const [chapterId, setChapterId] = useState<string>('');
  const [taskDescription, setTaskDescription] = useState('');
  const [duration, setDuration] = useState(45);
  const [priority, setPriority] = useState<GoalPriority>('medium');
  const [assignedDate, setAssignedDate] = useState(today);
  const [deadline, setDeadline] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const visibleGoals = useMemo(
    () => dailyGoals.filter((g) => g.approval_status !== 'rejected'),
    [dailyGoals]
  );

  const todaysGoals = useMemo(
    () => visibleGoals.filter((g) => g.assigned_date === today),
    [visibleGoals, today]
  );

  const pendingGoals = useMemo(
    () => visibleGoals.filter((g) => !g.is_completed),
    [visibleGoals]
  );

  const previousGoals = useMemo(
    () => visibleGoals.filter((g) => g.assigned_date < today),
    [visibleGoals, today]
  );

  const weeklyGoals = useMemo(() => {
    const sevenDaysAgo = new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10);
    return visibleGoals.filter((g) => g.assigned_date >= sevenDaysAgo);
  }, [visibleGoals]);

  const todayCompleted = todaysGoals.filter((g) => g.is_completed).length;
  const todayCompletionPct =
    todaysGoals.length > 0 ? Math.round((todayCompleted / todaysGoals.length) * 100) : 0;

  const displayedGoals =
    tab === 'today'
      ? todaysGoals
      : tab === 'pending'
      ? pendingGoals
      : tab === 'history'
      ? previousGoals
      : weeklyGoals;

  const filteredChapters = useMemo(
    () => chapters.filter((c) => !subjectId || c.subject_id === subjectId),
    [chapters, subjectId]
  );

  const resetForm = () => {
    setEditingId(null);
    setSubjectId('');
    setChapterId('');
    setTaskDescription('');
    setDuration(45);
    setPriority('medium');
    setAssignedDate(today);
    setDeadline('');
  };

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !taskDescription.trim()) return;
    setSubmitting(true);
    try {
      if (editingId) {
        await updateDailyGoal(editingId, {
          subject_id: subjectId || null,
          chapter_id: chapterId || null,
          task_description: taskDescription.trim(),
          study_duration_minutes: duration,
          priority,
          assigned_date: assignedDate,
          deadline: deadline ? new Date(deadline).toISOString() : null,
        });
      } else {
        await createDailyGoal({
          student_id: user.id,
          subject_id: subjectId || null,
          chapter_id: chapterId || null,
          task_description: taskDescription.trim(),
          study_duration_minutes: duration,
          priority,
          assigned_date: assignedDate,
          deadline: deadline ? new Date(deadline).toISOString() : null,
          goal_category: 'student_personal',
          created_by: user.id,
        });
      }
      resetForm();
      await refresh();
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEdit = (goal: DailyGoal) => {
    setEditingId(goal.id);
    setSubjectId(goal.subject_id || '');
    setChapterId(goal.chapter_id || '');
    setTaskDescription(goal.task_description);
    setDuration(goal.study_duration_minutes);
    setPriority(goal.priority);
    setAssignedDate(goal.assigned_date);
    setDeadline(goal.deadline ? goal.deadline.slice(0, 16) : '');
  };

  const handleToggleComplete = async (goal: DailyGoal) => {
    const nextState = !goal.is_completed;
    await updateDailyGoal(goal.id, {
      is_completed: nextState,
      completed_at: nextState ? new Date().toISOString() : null,
    });
    if (nextState && user && profile) {
      await updateStudentStreakOnGoalComplete(user.id, profile);
    }
    await refresh();
  };

  const handleDelete = async (goalId: string) => {
    await deleteDailyGoal(goalId);
    await refresh();
  };

  const handleDownloadPdf = async () => {
    await downloadDailyStudyReportPdf({
      studentName: profile?.full_name || 'Student',
      studentId: profile?.student_code,
      standard: profile?.school_class?.name || 'Standard 10',
      academicYear: profile?.academic_year || '2026-27',
      branchName: profile?.branch?.name,
      dateLabel: today,
      goals: todaysGoals,
    });
  };

  return (
    <div className="space-y-6">
      {/* Daily Completion Header */}
      <div className="card-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-academy-navy flex items-center gap-2">
              <CheckSquare className="h-5 w-5 text-academy-green" />
              Daily Study Goals Planner
            </h2>
            <p className="text-sm text-slate-600">
              Track Teacher Assigned, Smart Suggested, and Personal Study Goals in one place.
            </p>
          </div>
          <button type="button" onClick={handleDownloadPdf} className="btn-outline">
            <Download className="h-4 w-4" />
            Download Today’s PDF
          </button>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-600">
            <span>
              Today’s Completion ({todayCompleted} / {todaysGoals.length} tasks)
            </span>
            <span className="text-academy-green text-sm">{todayCompletionPct}%</span>
          </div>
          <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-academy-green transition-all duration-500"
              style={{ width: `${todayCompletionPct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Add / Edit Personal Task Form */}
        <div className="lg:col-span-4">
          <form onSubmit={handleSaveTask} className="card-surface p-5 space-y-3.5">
            <h3 className="text-base font-extrabold text-academy-navy">
              {editingId ? 'Edit Personal Study Goal' : 'Add Personal Study Goal'}
            </h3>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Subject</label>
              <select
                value={subjectId}
                onChange={(e) => {
                  setSubjectId(e.target.value);
                  setChapterId('');
                }}
                className="input-field"
              >
                <option value="">General / All Subjects</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Chapter</label>
              <select
                value={chapterId}
                onChange={(e) => setChapterId(e.target.value)}
                className="input-field"
              >
                <option value="">Select Chapter (Optional)</option>
                {filteredChapters.map((c) => (
                  <option key={c.id} value={c.id}>
                    Ch {c.chapter_number}: {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">
                Task Description *
              </label>
              <input
                type="text"
                required
                value={taskDescription}
                onChange={(e) => setTaskDescription(e.target.value)}
                placeholder="e.g. Algebra Practice – 25 Questions"
                className="input-field"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600">
                  Duration (Mins)
                </label>
                <input
                  type="number"
                  min={5}
                  max={360}
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as GoalPriority)}
                  className="input-field"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600">Assigned Date</label>
                <input
                  type="date"
                  value={assignedDate}
                  onChange={(e) => setAssignedDate(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600">Deadline</label>
                <input
                  type="datetime-local"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="input-field"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button type="submit" disabled={submitting} className="btn-green flex-1">
                <Plus className="h-4 w-4" />
                {editingId ? 'Update Goal' : 'Add Goal'}
              </button>
              {editingId && (
                <button type="button" onClick={resetForm} className="btn-outline">
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Goals List & Tabs */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'today', label: `Today’s Goals (${todaysGoals.length})` },
              { id: 'pending', label: `Pending (${pendingGoals.length})` },
              { id: 'history', label: `Previous Goals (${previousGoals.length})` },
              { id: 'weekly', label: `Weekly View (${weeklyGoals.length})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as typeof tab)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  tab === t.id
                    ? 'bg-academy-navy text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {displayedGoals.length === 0 ? (
            <div className="card-surface p-8 text-center text-sm text-slate-500">
              No study goals found in this view.
            </div>
          ) : (
            <div className="space-y-3">
              {displayedGoals.map((goal) => {
                const meta = CATEGORY_META[goal.goal_category];
                const CatIcon = meta.icon;
                const isPersonal = goal.goal_category === 'student_personal';

                return (
                  <div
                    key={goal.id}
                    className={`card-surface p-4 transition ${
                      goal.is_completed ? 'bg-emerald-50/40 border-emerald-200' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => handleToggleComplete(goal)}
                        className="mt-0.5 text-academy-green hover:scale-110 transition"
                        title={goal.is_completed ? 'Mark as Pending' : 'Mark Completed'}
                      >
                        {goal.is_completed ? (
                          <CheckCircle2 className="h-6 w-6 text-academy-green" />
                        ) : (
                          <Circle className="h-6 w-6 text-slate-300 hover:text-academy-green" />
                        )}
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${meta.badge}`}
                          >
                            <CatIcon className="h-3 w-3" />
                            {meta.label}
                          </span>

                          {goal.subject && (
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-academy-navy">
                              {goal.subject.name}
                            </span>
                          )}

                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-bold uppercase ${
                              goal.priority === 'high'
                                ? 'bg-rose-100 text-rose-700'
                                : goal.priority === 'medium'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {goal.priority}
                          </span>
                        </div>

                        <p
                          className={`mt-1.5 text-sm font-bold ${
                            goal.is_completed ? 'line-through text-slate-400' : 'text-slate-900'
                          }`}
                        >
                          {goal.task_description}
                        </p>

                        <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {goal.study_duration_minutes} mins
                          </span>
                          <span>Date: {goal.assigned_date}</span>
                          {goal.chapter && (
                            <span>
                              Ch {goal.chapter.chapter_number}: {goal.chapter.title}
                            </span>
                          )}
                          {goal.deadline && (
                            <span>Due: {new Date(goal.deadline).toLocaleString('en-IN')}</span>
                          )}
                        </div>
                      </div>

                      {isPersonal && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(goal)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-academy-navy"
                            title="Edit Personal Task"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(goal.id)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                            title="Delete Personal Task"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
