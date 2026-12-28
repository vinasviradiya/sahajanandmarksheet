import React from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  Target,
  CheckCircle2,
  Flame,
  BookOpen,
  Sparkles,
  Award,
  TrendingUp,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { CountdownWidget } from '../../components/student/CountdownWidget';
import type { StudentOutletContext } from './StudentShell';

export const StudentOverviewPage: React.FC = () => {
  const { profile } = useAuth();
  const {
    subjects,
    chapters,
    examSettings,
    marksheet,
    dailyGoals,
    chapterProgress,
    testResults,
    earnedAchievements,
    loading,
  } = useOutletContext<StudentOutletContext>();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-academy-navy" />
      </div>
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  const todaysGoals = dailyGoals.filter(
    (g) => g.assigned_date === today && g.approval_status !== 'rejected'
  );
  const todayCompleted = todaysGoals.filter((g) => g.is_completed).length;
  const dailyPct =
    todaysGoals.length > 0 ? Math.round((todayCompleted / todaysGoals.length) * 100) : 0;

  const completedChapters = chapterProgress.filter((p) => p.status === 'completed').length;
  const syllabusPct =
    chapters.length > 0 ? Math.round((completedChapters / chapters.length) * 100) : 0;

  const avgTestPct =
    testResults.length > 0
      ? Math.round(
          testResults.reduce((sum, r) => sum + (r.marks_obtained / r.max_marks) * 100, 0) /
            testResults.length
        )
      : null;

  return (
    <div className="space-y-6">
      {/* Greeting Banner */}
      <div className="card-surface p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-academy-green">
            {profile?.school_class?.name || 'Standard 10'} • {profile?.board?.code || 'GSEB'} •{' '}
            {profile?.academic_year || '2026-27'}
          </p>
          <h2 className="mt-1 text-2xl font-extrabold text-academy-navy">
            Welcome back, {profile?.full_name || profile?.display_name || 'Student'}!
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Branch: {profile?.branch?.name || 'Sahajanand Academy, Katargam'} • Student ID:{' '}
            <span className="font-semibold text-slate-800">{profile?.student_code || 'Assigned by Admin'}</span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link to="/student/marksheet" className="btn-primary">
            <Target className="h-4 w-4" />
            {marksheet ? 'View Goal Marksheet' : 'Set Target Marksheet'}
          </Link>
          <Link to="/student/daily-goals" className="btn-green">
            <CheckCircle2 className="h-4 w-4" />
            Today’s Goals ({todayCompleted}/{todaysGoals.length})
          </Link>
        </div>
      </div>

      {/* Countdown */}
      <CountdownWidget examSettings={examSettings} syllabusCompletionPercent={syllabusPct} />

      {/* Key KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Board Target
            </span>
            <Target className="h-5 w-5 text-academy-navy" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-academy-navy">
            {marksheet ? `${marksheet.target_percentage}%` : 'Not Set'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {marksheet
              ? `${marksheet.total_target_marks} / ${marksheet.total_max_marks} Marks`
              : `${subjects.length} configured subjects ready`}
          </p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Today’s Completion
            </span>
            <CheckCircle2 className="h-5 w-5 text-academy-green" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-academy-green">{dailyPct}%</p>
          <p className="mt-1 text-xs text-slate-500">
            {todayCompleted} of {todaysGoals.length} tasks finished today
          </p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Study Streak & Badges
            </span>
            <Flame className="h-5 w-5 text-orange-500" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-academy-navy">
            {profile?.streak_days ?? 0} Days
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {earnedAchievements.length} achievement badge(s) earned • {profile?.points ?? 0} pts
          </p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Test Average
            </span>
            <TrendingUp className="h-5 w-5 text-navy-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-academy-navy">
            {avgTestPct !== null ? `${avgTestPct}%` : 'No Tests'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {testResults.length} test score(s) recorded
          </p>
        </div>
      </div>

      {/* Quick Action Columns */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Today's Goals Preview */}
        <div className="card-surface p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-extrabold text-academy-navy">Today’s Study Goals</h3>
            <Link
              to="/student/daily-goals"
              className="text-xs font-bold text-academy-green hover:underline inline-flex items-center gap-1"
            >
              Manage Goals <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {todaysGoals.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
              No goals assigned for today yet. Visit Daily Goals or Smart Study Planner to add tasks.
            </div>
          ) : (
            <div className="mt-4 space-y-2.5">
              {todaysGoals.slice(0, 5).map((goal) => (
                <div
                  key={goal.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-sm"
                >
                  <div>
                    <span className="text-[11px] font-bold uppercase text-academy-navy">
                      {goal.subject?.name || 'General'} • {goal.study_duration_minutes} mins
                    </span>
                    <p
                      className={`font-semibold ${
                        goal.is_completed ? 'line-through text-slate-400' : 'text-slate-800'
                      }`}
                    >
                      {goal.task_description}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      goal.is_completed
                        ? 'bg-emerald-100 text-academy-emerald'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {goal.is_completed ? 'Done' : goal.goal_category.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Smart Planner & Achievements Shortcuts */}
        <div className="space-y-6">
          <div className="card-surface p-6 bg-gradient-to-br from-navy-50 to-white">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-academy-navy p-2.5 text-white">
                <Sparkles className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-extrabold text-academy-navy">
                  Smart Study Recommendation Engine
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Analyze weak subjects, pending chapters, and target mark gaps to generate today’s
                  personalized study plan.
                </p>
                <Link to="/student/smart-planner" className="btn-primary mt-4 text-xs">
                  Open Smart Study Planner
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>

          <div className="card-surface p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-academy-navy flex items-center gap-2">
                <Award className="h-5 w-5 text-academy-green" />
                Recent Badges & Syllabus Status
              </h3>
              <Link to="/student/syllabus" className="text-xs font-bold text-academy-navy hover:underline">
                Syllabus ({syllabusPct}%) →
              </Link>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {earnedAchievements.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Complete daily goals and chapter revisions to unlock your first achievement badge!
                </p>
              ) : (
                earnedAchievements.map((ea) => (
                  <span
                    key={ea.id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-academy-emerald"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    {ea.achievement?.title}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
