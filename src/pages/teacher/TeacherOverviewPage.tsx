import React from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Users, CheckSquare, AlertTriangle, ClipboardList, Loader2, ArrowRight } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import type { StaffOutletContext } from './TeacherShell';

export const TeacherOverviewPage: React.FC = () => {
  const { profile } = useAuth();
  const { students, dailyGoals, testResults, loading } = useOutletContext<StaffOutletContext>();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-academy-navy" />
      </div>
    );
  }

  const assignedStudents = students.filter(
    (s) => !profile?.branch_id || s.branch_id === profile.branch_id || s.assigned_teacher_id === profile?.id
  );
  const today = new Date().toISOString().slice(0, 10);
  const todaysGoals = dailyGoals.filter((g) => g.assigned_date === today);
  const pendingToday = todaysGoals.filter((g) => !g.is_completed);

  const studentsWithPending = new Set(pendingToday.map((g) => g.student_id));

  return (
    <div className="space-y-6">
      <div className="card-surface p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-academy-green">
            Faculty Dashboard • {profile?.branch?.name || 'All Branches'}
          </p>
          <h2 className="mt-1 text-2xl font-extrabold text-academy-navy">
            Welcome, {profile?.full_name || 'Faculty'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Assign daily goals, approve smart recommendations, enter test marks, and guide Standard 10 students.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/teacher/assign-goals" className="btn-primary">
            Assign Daily Goals
          </Link>
          <Link to="/teacher/test-results" className="btn-green">
            Enter Test Marks
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card-surface p-5">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
            <span>Students</span>
            <Users className="h-5 w-5 text-academy-navy" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-academy-navy">{assignedStudents.length}</p>
          <p className="mt-1 text-xs text-slate-500">In your branch / total {students.length}</p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
            <span>Today’s Goals</span>
            <CheckSquare className="h-5 w-5 text-academy-green" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-academy-green">{todaysGoals.length}</p>
          <p className="mt-1 text-xs text-slate-500">Assigned across students today</p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
            <span>Students Pending</span>
            <AlertTriangle className="h-5 w-5 text-amber-500" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-amber-600">
            {studentsWithPending.size}
          </p>
          <p className="mt-1 text-xs text-slate-500">Have unfinished tasks today</p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
            <span>Test Entries</span>
            <ClipboardList className="h-5 w-5 text-navy-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-academy-navy">{testResults.length}</p>
          <p className="mt-1 text-xs text-slate-500">Total score records</p>
        </div>
      </div>

      {/* Students Requiring Follow-up */}
      <div className="card-surface p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-academy-navy">
            Students with Pending Tasks Today
          </h3>
          <Link
            to="/teacher/assign-goals"
            className="text-xs font-bold text-academy-green hover:underline inline-flex items-center gap-1"
          >
            Review All Goals <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {studentsWithPending.size === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            No pending tasks flagged for today.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-600">
                  <th className="px-4 py-2.5">Student</th>
                  <th className="px-4 py-2.5">Student ID</th>
                  <th className="px-4 py-2.5">Branch</th>
                  <th className="px-4 py-2.5">Pending Today</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {Array.from(studentsWithPending).map((sid) => {
                  const st = students.find((s) => s.id === sid);
                  const count = pendingToday.filter((g) => g.student_id === sid).length;
                  return (
                    <tr key={sid}>
                      <td className="px-4 py-2.5 font-bold text-academy-navy">
                        {st?.full_name || 'Student'}
                      </td>
                      <td className="px-4 py-2.5 text-slate-600">{st?.student_code || '-'}</td>
                      <td className="px-4 py-2.5 text-slate-600">{st?.branch?.name || '-'}</td>
                      <td className="px-4 py-2.5">
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                          {count} pending
                        </span>
                      </td>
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
