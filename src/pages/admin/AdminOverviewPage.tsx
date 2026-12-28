import React from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Users,
  GraduationCap,
  BarChart3,
  CheckSquare,
  BookOpen,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import type { StaffOutletContext } from '../teacher/TeacherShell';

export const AdminOverviewPage: React.FC = () => {
  const {
    students,
    teachers,
    branches,
    classes,
    chapters,
    dailyGoals,
    testResults,
    chapterProgress,
    loading,
  } = useOutletContext<StaffOutletContext>();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-academy-navy" />
      </div>
    );
  }

  const avgTestPct =
    testResults.length > 0
      ? Math.round(
          testResults.reduce((s, r) => s + (r.marks_obtained / r.max_marks) * 100, 0) /
            testResults.length
        )
      : 0;

  const doneGoals = dailyGoals.filter((g) => g.is_completed).length;
  const goalCompletionPct =
    dailyGoals.length > 0 ? Math.round((doneGoals / dailyGoals.length) * 100) : 0;

  const totalPossibleProgress = students.length * chapters.length;
  const completedChapterEntries = chapterProgress.filter((p) => p.status === 'completed').length;
  const syllabusCompletionPct =
    totalPossibleProgress > 0
      ? Math.round((completedChapterEntries / totalPossibleProgress) * 100)
      : 0;

  const branchData = branches.map((b) => ({
    name: `Branch ${b.branch_number}`,
    students: students.filter((s) => s.branch_id === b.id).length,
  }));

  const standardData = classes.map((c) => ({
    name: c.name,
    students: students.filter((s) => s.class_id === c.id).length,
  }));

  // Students requiring attention: low test average (<55%) or multiple incomplete goals
  const attentionStudents = students.filter((st) => {
    const sTests = testResults.filter((t) => t.student_id === st.id);
    const avg =
      sTests.length > 0
        ? sTests.reduce((sum, r) => sum + (r.marks_obtained / r.max_marks) * 100, 0) / sTests.length
        : null;
    const pendingGoals = dailyGoals.filter(
      (g) => g.student_id === st.id && !g.is_completed
    ).length;
    return (avg !== null && avg < 55) || pendingGoals >= 3;
  });

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <div className="card-surface p-4">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
            <span>Students</span>
            <Users className="h-4 w-4 text-academy-navy" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-academy-navy">{students.length}</p>
        </div>

        <div className="card-surface p-4">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
            <span>Teachers</span>
            <GraduationCap className="h-4 w-4 text-academy-green" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-academy-navy">{teachers.length}</p>
        </div>

        <div className="card-surface p-4">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
            <span>Avg Test Score</span>
            <BarChart3 className="h-4 w-4 text-navy-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-academy-navy">{avgTestPct}%</p>
        </div>

        <div className="card-surface p-4">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
            <span>Daily Goals</span>
            <CheckSquare className="h-4 w-4 text-academy-green" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-academy-green">{goalCompletionPct}%</p>
        </div>

        <div className="card-surface p-4">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
            <span>Syllabus Avg</span>
            <BookOpen className="h-4 w-4 text-academy-green" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-academy-navy">{syllabusCompletionPct}%</p>
        </div>

        <div className="card-surface p-4 border-amber-200 bg-amber-50/40">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-amber-800">
            <span>Need Attention</span>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-amber-700">{attentionStudents.length}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-5">
          <h3 className="text-base font-extrabold text-academy-navy">Branch-Wise Students</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={branchData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="students" fill="#0F2347" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5">
          <h3 className="text-base font-extrabold text-academy-navy">Standard-Wise Students</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={standardData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="students" fill="#16A34A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card-surface p-5">
        <h3 className="text-base font-extrabold text-academy-navy">
          Students Requiring Attention ({attentionStudents.length})
        </h3>
        {attentionStudents.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">
            No students currently flagged for low scores or 3+ overdue tasks.
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-600">
                  <th className="px-4 py-2.5">Student</th>
                  <th className="px-4 py-2.5">Student ID</th>
                  <th className="px-4 py-2.5">Branch</th>
                  <th className="px-4 py-2.5">Pending Goals</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {attentionStudents.map((st) => (
                  <tr key={st.id}>
                    <td className="px-4 py-2.5 font-bold text-academy-navy">{st.full_name}</td>
                    <td className="px-4 py-2.5">{st.student_code || '-'}</td>
                    <td className="px-4 py-2.5 text-xs">{st.branch?.name || '-'}</td>
                    <td className="px-4 py-2.5 text-amber-700 font-bold">
                      {dailyGoals.filter((g) => g.student_id === st.id && !g.is_completed).length}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
