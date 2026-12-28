import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { Clock, Calendar, Target, CheckCircle2 } from 'lucide-react';
import { CountdownWidget } from '../../components/student/CountdownWidget';
import type { StudentOutletContext } from './StudentShell';

export const ExamCountdownPage: React.FC = () => {
  const { examSettings, chapters, chapterProgress, dailyGoals } =
    useOutletContext<StudentOutletContext>();

  const completedChapters = chapterProgress.filter((p) => p.status === 'completed').length;
  const syllabusPct =
    chapters.length > 0 ? Math.round((completedChapters / chapters.length) * 100) : 0;

  const completedGoals = dailyGoals.filter((g) => g.is_completed).length;

  return (
    <div className="space-y-6">
      <CountdownWidget examSettings={examSettings} syllabusCompletionPercent={syllabusPct} />

      <div className="grid gap-5 sm:grid-cols-3">
        <div className="card-surface p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-slate-500">
            <Calendar className="h-4 w-4 text-academy-navy" />
            Academic Year
          </div>
          <p className="mt-2 text-2xl font-extrabold text-academy-navy">
            {examSettings?.academic_year || '2026-27'}
          </p>
          <p className="mt-1 text-xs text-slate-500">Configured by Academy Admin</p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-slate-500">
            <Target className="h-4 w-4 text-academy-green" />
            Syllabus Readiness
          </div>
          <p className="mt-2 text-2xl font-extrabold text-academy-green">{syllabusPct}%</p>
          <p className="mt-1 text-xs text-slate-500">
            {completedChapters} of {chapters.length} chapters completed
          </p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-slate-500">
            <CheckCircle2 className="h-4 w-4 text-navy-600" />
            Daily Goals Logged
          </div>
          <p className="mt-2 text-2xl font-extrabold text-academy-navy">{completedGoals}</p>
          <p className="mt-1 text-xs text-slate-500">Total study tasks completed</p>
        </div>
      </div>

      <div className="card-surface p-6">
        <h3 className="text-lg font-extrabold text-academy-navy flex items-center gap-2">
          <Clock className="h-5 w-5 text-academy-green" />
          Board Exam Preparation Milestones
        </h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-3 text-sm">
          <div className="rounded-2xl border border-slate-200 p-4">
            <p className="font-bold text-academy-navy">Phase 1: Core Syllabus</p>
            <p className="mt-1 text-slate-600">
              Complete all chapters in Mathematics, Science, English, Gujarati & Social Science.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 p-4">
            <p className="font-bold text-academy-navy">Phase 2: Weak Subject Closing</p>
            <p className="mt-1 text-slate-600">
              Use Smart Study Planner and Chapter Tests to close every mark gap against your target.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 p-4">
            <p className="font-bold text-academy-navy">Phase 3: Prelim & Mock Boards</p>
            <p className="mt-1 text-slate-600">
              Practice full 3-hour timed papers and review Revision Required chapters.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
