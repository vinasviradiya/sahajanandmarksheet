import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Users, Search } from 'lucide-react';
import type { StaffOutletContext } from './TeacherShell';

export const TeacherStudentsPage: React.FC = () => {
  const { students, branches, marksheets, dailyGoals, testResults } =
    useOutletContext<StaffOutletContext>();
  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('all');

  const filtered = students.filter((s) => {
    const matchesBranch = branchFilter === 'all' || s.branch_id === branchFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      s.full_name.toLowerCase().includes(q) ||
      (s.student_code || '').toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q);
    return matchesBranch && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="card-surface p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-academy-green" />
          <h2 className="text-lg font-extrabold text-academy-navy">
            Assigned Students ({filtered.length})
          </h2>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or ID..."
              className="input-field pl-9 w-56"
            />
          </div>
          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="input-field w-56"
          >
            <option value="all">All Branches</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="card-surface overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-600">
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Student ID</th>
              <th className="px-4 py-3">Branch</th>
              <th className="px-4 py-3">Target %</th>
              <th className="px-4 py-3">Goals Completed</th>
              <th className="px-4 py-3">Test Avg</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  No students match your filters.
                </td>
              </tr>
            ) : (
              filtered.map((s) => {
                const ms = marksheets.find((m) => m.student_id === s.id);
                const sGoals = dailyGoals.filter((g) => g.student_id === s.id);
                const sDone = sGoals.filter((g) => g.is_completed).length;
                const sTests = testResults.filter((t) => t.student_id === s.id);
                const avg =
                  sTests.length > 0
                    ? Math.round(
                        sTests.reduce((sum, r) => sum + (r.marks_obtained / r.max_marks) * 100, 0) /
                          sTests.length
                      )
                    : null;

                return (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-bold text-academy-navy">{s.full_name}</p>
                      <p className="text-xs text-slate-500">{s.email}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold">{s.student_code || '-'}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{s.branch?.name || '-'}</td>
                    <td className="px-4 py-3 font-bold text-academy-green">
                      {ms ? `${ms.target_percentage}%` : 'Not Set'}
                    </td>
                    <td className="px-4 py-3">
                      {sDone} / {sGoals.length}
                    </td>
                    <td className="px-4 py-3 font-bold text-academy-navy">
                      {avg !== null ? `${avg}%` : 'N/A'}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
