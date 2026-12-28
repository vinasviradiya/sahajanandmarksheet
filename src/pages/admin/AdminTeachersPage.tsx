import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { GraduationCap, UserPlus } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { StaffOutletContext } from '../teacher/TeacherShell';

export const AdminTeachersPage: React.FC = () => {
  const { profiles, teachers, branches, roles, refresh } =
    useOutletContext<StaffOutletContext>();

  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [branchId, setBranchId] = useState(branches[0]?.id || '');
  const [msg, setMsg] = useState<string | null>(null);

  const teacherRole = roles.find((r) => r.name === 'teacher');
  const studentRole = roles.find((r) => r.name === 'student');

  const nonTeacherProfiles = profiles.filter((p) => p.role?.name !== 'teacher');

  const handleAssignTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !teacherRole || !selectedAccountId) return;
    await supabase
      .from('profiles')
      .update({
        role_id: teacherRole.id,
        branch_id: branchId || null,
      })
      .eq('id', selectedAccountId);
    setSelectedAccountId('');
    setMsg('Teacher role and branch assignment updated.');
    await refresh();
  };

  const handleDemoteToStudent = async (id: string) => {
    if (!supabase || !studentRole) return;
    await supabase.from('profiles').update({ role_id: studentRole.id }).eq('id', id);
    await refresh();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleAssignTeacher} className="card-surface p-5 space-y-4">
        <h2 className="text-lg font-extrabold text-academy-navy flex items-center gap-2">
          <UserPlus className="h-5 w-5 text-academy-green" />
          Assign Teacher Role to Registered User
        </h2>
        <p className="text-xs text-slate-600">
          Have the faculty member register an account first, then promote them to Teacher and
          assign their Katargam branch here.
        </p>

        {msg && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-900">
            {msg}
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-3">
          <select
            required
            value={selectedAccountId}
            onChange={(e) => setSelectedAccountId(e.target.value)}
            className="input-field"
          >
            <option value="">Select Registered User...</option>
            {nonTeacherProfiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.full_name || p.email} ({p.role?.name})
              </option>
            ))}
          </select>

          <select
            value={branchId}
            onChange={(e) => setBranchId(e.target.value)}
            className="input-field"
          >
            <option value="">All Branches</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <button type="submit" className="btn-green">
            Grant Teacher Access
          </button>
        </div>
      </form>

      <div className="card-surface p-5">
        <h3 className="text-base font-extrabold text-academy-navy flex items-center gap-2 mb-4">
          <GraduationCap className="h-5 w-5 text-academy-navy" />
          Active Academy Teachers ({teachers.length})
        </h3>
        {teachers.length === 0 ? (
          <p className="text-sm text-slate-500">No teacher accounts assigned yet.</p>
        ) : (
          <div className="divide-y divide-slate-200">
            {teachers.map((t) => (
              <div key={t.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-bold text-academy-navy">{t.full_name || t.display_name}</p>
                  <p className="text-xs text-slate-500">
                    {t.email} • {t.branch?.name || 'All Branches'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDemoteToStudent(t.id)}
                  className="btn-outline text-xs"
                >
                  Revert to Student
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
