import React, { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { RotateCcw, PlusCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { createDailyGoal, upsertChapterProgress } from '../../lib/dataService';
import type { StudentOutletContext } from './StudentShell';

export const RevisionPlannerPage: React.FC = () => {
  const { user } = useAuth();
  const { subjects, chapters, chapterProgress, refresh } =
    useOutletContext<StudentOutletContext>();
  const [busyId, setBusyId] = useState<string | null>(null);

  const progressMap = useMemo(
    () => new Map(chapterProgress.map((p) => [p.chapter_id, p])),
    [chapterProgress]
  );

  const revisionQueue = useMemo(() => {
    return chapters
      .map((chap) => {
        const prog = progressMap.get(chap.id);
        return { chap, prog, subj: subjects.find((s) => s.id === chap.subject_id) };
      })
      .filter(
        ({ prog }) =>
          prog?.status === 'revision_required' || prog?.status === 'completed'
      )
      .sort((a, b) => {
        if (a.prog?.status === 'revision_required' && b.prog?.status !== 'revision_required')
          return -1;
        if (b.prog?.status === 'revision_required' && a.prog?.status !== 'revision_required')
          return 1;
        return (a.prog?.revision_count ?? 0) - (b.prog?.revision_count ?? 0);
      });
  }, [chapters, progressMap, subjects]);

  const handleLogRevision = async (chapterId: string, subjectId: string) => {
    if (!user) return;
    setBusyId(chapterId);
    try {
      const existing = progressMap.get(chapterId);
      await upsertChapterProgress({
        student_id: user.id,
        subject_id: subjectId,
        chapter_id: chapterId,
        status: 'completed',
        revision_count: (existing?.revision_count ?? 0) + 1,
      });
      await refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleScheduleToday = async (chapterId: string, subjectId: string, title: string) => {
    if (!user) return;
    setBusyId(chapterId);
    try {
      await createDailyGoal({
        student_id: user.id,
        subject_id: subjectId,
        chapter_id: chapterId,
        task_description: `Revision Session: ${title}`,
        study_duration_minutes: 45,
        priority: 'high',
        assigned_date: new Date().toISOString().slice(0, 10),
        goal_category: 'student_personal',
        created_by: user.id,
      });
      await refresh();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="card-surface p-5 sm:p-6">
        <h2 className="text-xl font-extrabold text-academy-navy flex items-center gap-2">
          <RotateCcw className="h-5 w-5 text-academy-green" />
          Board Exam Revision Planner
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Chapters marked <strong>Revision Required</strong> or <strong>Completed</strong> appear
          here so you can log multiple revision rounds and earn the Revision Master badge.
        </p>
      </div>

      {revisionQueue.length === 0 ? (
        <div className="card-surface p-8 text-center text-sm text-slate-500">
          Mark chapters as Completed or Revision Required in the Syllabus Tracker to build your
          revision queue.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {revisionQueue.map(({ chap, prog, subj }) => (
            <div key={chap.id} className="card-surface p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-navy-50 px-2.5 py-0.5 text-xs font-bold text-academy-navy">
                    {subj?.name || 'Subject'} • Ch {chap.chapter_number}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      prog?.status === 'revision_required'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-academy-emerald'
                    }`}
                  >
                    {prog?.status === 'revision_required' ? 'Revision Required' : 'Completed'}
                  </span>
                </div>
                <h3 className="mt-2 font-bold text-slate-900">{chap.title}</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Revisions Completed: <strong>{prog?.revision_count ?? 0}</strong>
                  {prog?.last_revised_at &&
                    ` • Last revised ${new Date(prog.last_revised_at).toLocaleDateString('en-IN')}`}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busyId === chap.id}
                  onClick={() => handleLogRevision(chap.id, chap.subject_id)}
                  className="btn-green text-xs"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Log Revision (+1)
                </button>
                <button
                  type="button"
                  disabled={busyId === chap.id}
                  onClick={() => handleScheduleToday(chap.id, chap.subject_id, chap.title)}
                  className="btn-outline text-xs"
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                  Add to Today’s Goals
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
