import React, { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { BookOpen } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { upsertChapterProgress } from '../../lib/dataService';
import type { ChapterStatus } from '../../types/database';
import type { StudentOutletContext } from './StudentShell';

const STATUS_OPTIONS: { value: ChapterStatus; label: string; style: string }[] = [
  { value: 'not_started', label: 'Not Started', style: 'bg-slate-100 text-slate-700' },
  { value: 'in_progress', label: 'In Progress', style: 'bg-blue-100 text-blue-800' },
  { value: 'completed', label: 'Completed', style: 'bg-emerald-100 text-academy-emerald' },
  { value: 'revision_required', label: 'Revision Required', style: 'bg-amber-100 text-amber-800' },
];

export const SyllabusTrackerPage: React.FC = () => {
  const { user } = useAuth();
  const { subjects, chapters, chapterProgress, refresh } =
    useOutletContext<StudentOutletContext>();
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const progressMap = useMemo(
    () => new Map(chapterProgress.map((p) => [p.chapter_id, p])),
    [chapterProgress]
  );

  const subjectSummaries = useMemo(() => {
    return subjects.map((subj) => {
      const subjChaps = chapters.filter((c) => c.subject_id === subj.id);
      const completed = subjChaps.filter((c) => progressMap.get(c.id)?.status === 'completed').length;
      const revision = subjChaps.filter(
        (c) => progressMap.get(c.id)?.status === 'revision_required'
      ).length;
      const pending = subjChaps.length - completed;
      const pct = subjChaps.length > 0 ? Math.round((completed / subjChaps.length) * 100) : 0;

      return {
        subjectId: subj.id,
        subjectName: subj.name,
        total: subjChaps.length,
        completed,
        pending,
        revision,
        completionPercent: pct,
      };
    });
  }, [subjects, chapters, progressMap]);

  const displayedChapters = useMemo(
    () =>
      chapters.filter(
        (c) => selectedSubjectId === 'all' || c.subject_id === selectedSubjectId
      ),
    [chapters, selectedSubjectId]
  );

  const handleStatusChange = async (
    subjectId: string,
    chapterId: string,
    nextStatus: ChapterStatus
  ) => {
    if (!user) return;
    setUpdatingId(chapterId);
    try {
      const existing = progressMap.get(chapterId);
      await upsertChapterProgress({
        student_id: user.id,
        subject_id: subjectId,
        chapter_id: chapterId,
        status: nextStatus,
        revision_count: existing?.revision_count ?? 0,
      });
      await refresh();
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Progress Chart */}
      <div className="card-surface p-5 sm:p-6">
        <h2 className="text-lg font-extrabold text-academy-navy flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-academy-green" />
          Subject-Wise Syllabus Completion
        </h2>
        {subjectSummaries.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            Admin or Teachers will configure subjects and chapters shortly.
          </p>
        ) : (
          <>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectSummaries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="subjectName" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar
                    dataKey="completionPercent"
                    name="Completion %"
                    fill="#16A34A"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {subjectSummaries.map((s) => (
                <div key={s.subjectId} className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-academy-navy">{s.subjectName}</h3>
                    <span className="text-sm font-extrabold text-academy-green">
                      {s.completionPercent}%
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-academy-green"
                      style={{ width: `${s.completionPercent}%` }}
                    />
                  </div>
                  <div className="mt-3 grid grid-cols-3 text-center text-xs text-slate-600">
                    <div>
                      <p className="font-bold text-slate-900">{s.total}</p>
                      <p>Total</p>
                    </div>
                    <div>
                      <p className="font-bold text-academy-emerald">{s.completed}</p>
                      <p>Done</p>
                    </div>
                    <div>
                      <p className="font-bold text-amber-600">{s.revision}</p>
                      <p>Revision</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Chapter-by-Chapter Tracker */}
      <div className="card-surface p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-extrabold text-academy-navy">Chapter Tracker</h3>
          <select
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            className="input-field w-full sm:w-64"
          >
            <option value="all">All Subjects</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {displayedChapters.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No chapters published for the selected subject yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-200">
            {displayedChapters.map((chap) => {
              const subj = subjects.find((s) => s.id === chap.subject_id);
              const prog = progressMap.get(chap.id);
              const status = prog?.status ?? 'not_started';
              return (
                <div
                  key={chap.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5"
                >
                  <div>
                    <span className="text-[11px] font-bold uppercase text-academy-navy">
                      {subj?.name} • Chapter {chap.chapter_number}
                    </span>
                    <p className="font-bold text-slate-900">{chap.title}</p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {STATUS_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        disabled={updatingId === chap.id}
                        onClick={() => handleStatusChange(chap.subject_id, chap.id, opt.value)}
                        className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                          status === opt.value
                            ? `${opt.style} ring-2 ring-academy-navy/30`
                            : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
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
