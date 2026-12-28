import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Users, Search } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { StaffOutletContext } from '../teacher/TeacherShell';

export const AdminStudentsPage: React.FC = () => {
  const { students, teachers, branches, roles, refresh } =
    useOutletContext<StaffOutletContext>();
  const [search, setSearch] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filtered = students.filter((s) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      s.full_name.toLowerCase().includes(q) ||
      (s.student_code || '').toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q)
    );
  });

  const handleUpdate = async (
    studentId: string,
    updates: Record<string, string | boolean | null>
  ) => {
    if (!supabase) return;
    setUpdatingId(studentId);
    await supabase.from('profiles').update(updates).eq('id', studentId);
    setUpdatingId(null);
    await refresh();
  };

  return (
    <div className="space-y-5">
      <div className="card-surface p-5 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-lg font-extrabold text-academy-navy flex items-center gap-2">
          <Users className="h-5 w-5 text-academy-green" />
          Manage Students ({filtered.length})
        </h2>
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, ID, email..."
            className="input-field pl-9 w-64"
          />
        </div>
      </div>

      <div className="card-surface overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-600">
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Student ID</th>
              <th className="px-4 py-3">Branch</th>
              <th className="px-4 py-3">Assigned Teacher</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filtered.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-3">
                  <p className="font-bold text-academy-navy">{s.full_name}</p>
                  <p className="text-xs text-slate-500">{s.email} • {s.mobile_number || '-'}</p>
                </td>
                <td className="px-4 py-3 font-semibold">{s.student_code || '-'}</td>
                <td className="px-4 py-3">
                  <select
                    disabled={updatingId === s.id}
                    value={s.branch_id || ''}
                    onChange={(e) =>
                      handleUpdate(s.id, { branch_id: e.target.value || null })
                    }
                    className="input-field py-1.5 text-xs"
                  >
                    <option value="">Unassigned</option>
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        Branch {b.branch_number}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <select
                    disabled={updatingId === s.id}
                    value={s.assigned_teacher_id || ''}
                    onChange={(e) =>
                      handleUpdate(s.id, { assigned_teacher_id: e.target.value || null })
                    }
                    className="input-field py-1.5 text-xs"
                  >
                    <option value="">Unassigned</option>
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.full_name}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <select
                    disabled={updatingId === s.id}
                    value={s.role_id}
                    onChange={(e) => handleUpdate(s.id, { role_id: e.target.value })}
                    className="input-field py-1.5 text-xs"
                  >
                    {roles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleUpdate(s.id, { is_active: !s.is_active })}
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      s.is_active
                        ? 'bg-emerald-100 text-academy-emerald'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {s.is_active ? 'Active' : 'Inactive'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
