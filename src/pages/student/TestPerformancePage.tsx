import React, { useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import { BarChart3, TrendingUp, AlertTriangle, Info } from 'lucide-react';
import type { StudentOutletContext } from './StudentShell';

export const TestPerformancePage: React.FC = () => {
  const { subjects, marksheet, testResults, chapters, chapterProgress } =
    useOutletContext<StudentOutletContext>();

  const subjectStats = useMemo(() => {
    return subjects.map((subj) => {
      const subjTests = testResults.filter((r) => r.subject_id === subj.id);
      const latest = subjTests[subjTests.length - 1];
      const prev = subjTests.length > 1 ? subjTests[subjTests.length - 2] : null;
      const latestPct = latest ? Math.round((latest.marks_obtained / latest.max_marks) * 100) : 0;
      const prevPct = prev ? Math.round((prev.marks_obtained / prev.max_marks) * 100) : null;

      const targetItem = marksheet?.items?.find((i) => i.subject_id === subj.id);
      const targetPct = targetItem
        ? Math.round((targetItem.target_total_marks / targetItem.max_marks) * 100)
        : marksheet?.target_percentage ?? 85;

      return {
        subject: subj.name,
        targetPct,
        latestPct,
        prevPct,
        hasTest: Boolean(latest),
        delta: prevPct !== null ? latestPct - prevPct : null,
        gap: latest ? targetPct - latestPct : null,
      };
    });
  }, [subjects, testResults, marksheet]);

  const timelineData = useMemo(() => {
    return testResults.map((tr, idx) => ({
      label: tr.test?.title || `Test ${idx + 1}`,
      subject: tr.subject?.name || 'Subject',
      percentage: Math.round((tr.marks_obtained / tr.max_marks) * 100),
      date: tr.test?.test_date || tr.created_at.slice(0, 10),
    }));
  }, [testResults]);

  const weakSubjects = subjectStats.filter(
    (s) => s.hasTest && ((s.gap !== null && s.gap >= 10) || s.latestPct < 50)
  );

  // Estimate calculation transparently labeled as an estimate
  const estimatedScorePct = useMemo(() => {
    if (testResults.length === 0) return null;
    const avgTestPct =
      testResults.reduce((sum, r) => sum + (r.marks_obtained / r.max_marks) * 100, 0) /
      testResults.length;
    const completedChaps = chapterProgress.filter((p) => p.status === 'completed').length;
    const syllabusFactor = chapters.length > 0 ? (completedChaps / chapters.length) * 100 : 50;
    return Math.min(99, Math.round(avgTestPct * 0.8 + syllabusFactor * 0.2));
  }, [testResults, chapterProgress, chapters]);

  return (
    <div className="space-y-6">
      {/* Summary Row */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card-surface p-5">
          <p className="text-xs font-bold uppercase text-slate-500">Tests Recorded</p>
          <p className="mt-2 text-3xl font-extrabold text-academy-navy">{testResults.length}</p>
          <p className="mt-1 text-xs text-slate-500">Weekly, Chapter, Monthly & Prelim records</p>
        </div>

        <div className="card-surface p-5">
          <p className="text-xs font-bold uppercase text-slate-500">Weak / Focus Subjects</p>
          <p className="mt-2 text-3xl font-extrabold text-amber-600">{weakSubjects.length}</p>
          <p className="mt-1 text-xs text-slate-500">
            {weakSubjects.length > 0
              ? weakSubjects.map((w) => w.subject).join(', ')
              : 'No weak subject flags'}
          </p>
        </div>

        <div className="card-surface p-5 border-emerald-200 bg-emerald-50/40">
          <p className="text-xs font-bold uppercase text-academy-emerald flex items-center gap-1">
            <Info className="h-3.5 w-3.5" />
            Estimated Performance (Estimate Only)
          </p>
          <p className="mt-2 text-3xl font-extrabold text-academy-navy">
            {estimatedScorePct !== null ? `~${estimatedScorePct}%` : 'Pending Tests'}
          </p>
          <p className="mt-1 text-[11px] text-slate-600">
            Projections are estimates from recent test scores & syllabus pace — not a guaranteed
            board exam result.
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-5 sm:p-6">
          <h3 className="text-base font-extrabold text-academy-navy flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-academy-green" />
            Target vs Latest Test Percentage
          </h3>
          {subjectStats.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-500">No subjects configured yet.</p>
          ) : (
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectStats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="subject" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="targetPct" name="Target %" fill="#0F2347" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="latestPct" name="Latest Test %" fill="#16A34A" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="card-surface p-5 sm:p-6">
          <h3 className="text-base font-extrabold text-academy-navy flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-academy-navy" />
            Test Score Improvement Graph
          </h3>
          {timelineData.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-500">
              Scores will plot here once your teacher enters test results.
            </p>
          ) : (
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={timelineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="percentage"
                    name="Score %"
                    stroke="#16A34A"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#0F2347' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Previous vs Current & Test-Wise Table */}
      <div className="card-surface p-5 sm:p-6">
        <h3 className="text-base font-extrabold text-academy-navy flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          Detailed Test-Wise Marks Ledger
        </h3>
        {testResults.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No test marks recorded for your profile yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-600">
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Test Title</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3">Marks</th>
                  <th className="px-4 py-3">Percentage</th>
                  <th className="px-4 py-3">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {testResults.map((tr) => {
                  const pct = Math.round((tr.marks_obtained / tr.max_marks) * 100);
                  return (
                    <tr key={tr.id}>
                      <td className="px-4 py-3 text-slate-600">
                        {tr.test?.test_date || tr.created_at.slice(0, 10)}
                      </td>
                      <td className="px-4 py-3 font-bold text-academy-navy">
                        {tr.test?.title || 'Assessment'}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-slate-600">
                        {tr.test?.test_type || '-'}
                      </td>
                      <td className="px-4 py-3 font-semibold">{tr.subject?.name || '-'}</td>
                      <td className="px-4 py-3 font-bold">
                        {tr.marks_obtained} / {tr.max_marks}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-academy-emerald">
                          {pct}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{tr.remarks || '-'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
