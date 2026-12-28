import React, { useState } from 'react';
import { User, Save, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

export const StudentProfilePage: React.FC = () => {
  const { user, profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [mobile, setMobile] = useState(profile?.mobile_number || '');
  const [schoolName, setSchoolName] = useState(profile?.school_name || '');
  const [dailyMinutes, setDailyMinutes] = useState(profile?.daily_study_minutes ?? 180);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !user) return;
    setSaving(true);
    setSaved(false);
    await supabase
      .from('profiles')
      .update({
        full_name: fullName.trim(),
        display_name: fullName.trim(),
        mobile_number: mobile.trim(),
        school_name: schoolName.trim(),
        daily_study_minutes: dailyMinutes,
      })
      .eq('id', user.id);
    await refreshProfile();
    setSaving(false);
    setSaved(true);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="card-surface p-6">
        <h2 className="text-xl font-extrabold text-academy-navy flex items-center gap-2">
          <User className="h-5 w-5 text-academy-green" />
          Student Profile & Study Availability
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Your Smart Study Planner uses your daily study availability to tailor recommendations.
        </p>

        {saved && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
            <CheckCircle2 className="h-4 w-4 text-academy-green" />
            Profile updated successfully!
          </div>
        )}

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                Student ID
              </label>
              <input
                type="text"
                readOnly
                value={profile?.student_code || 'Assigned by Academy'}
                className="input-field bg-slate-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                Email Address
              </label>
              <input
                type="email"
                readOnly
                value={profile?.email || ''}
                className="input-field bg-slate-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                Mobile Number
              </label>
              <input
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                School Name
              </label>
              <input
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                Daily Self-Study Availability (Minutes)
              </label>
              <input
                type="number"
                min={30}
                max={720}
                step={15}
                value={dailyMinutes}
                onChange={(e) => setDailyMinutes(Number(e.target.value))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                Branch
              </label>
              <input
                type="text"
                readOnly
                value={profile?.branch?.name || 'Katargam, Surat'}
                className="input-field bg-slate-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                Academic Year
              </label>
              <input
                type="text"
                readOnly
                value={profile?.academic_year || '2026-27'}
                className="input-field bg-slate-100"
              />
            </div>
          </div>

          <button type="submit" disabled={saving} className="btn-green">
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
};
