import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { CalendarClock, Save, RotateCcw, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { formatISTDateTime } from '../../lib/countdown';
import type { StaffOutletContext } from '../teacher/TeacherShell';

export const AdminExamSettingsPage: React.FC = () => {
  const { user } = useAuth();
  const { examSettings, refresh } = useOutletContext<StaffOutletContext>();

  const [examName, setExamName] = useState('GSEB SSC Board Examination 2027');
  const [academicYear, setAcademicYear] = useState('2026-27');
  const [examDateLocal, setExamDateLocal] = useState('');
  const [heading, setHeading] = useState('Your Board Exam Countdown 2027');
  const [subtext, setSubtext] = useState('Every Day Matters. Every Mark Counts.');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!examSettings) return;
    setExamName(examSettings.exam_name);
    setAcademicYear(examSettings.academic_year);
    setHeading(examSettings.motivational_heading);
    setSubtext(examSettings.motivational_subtext);
    if (examSettings.exam_datetime) {
      // Convert UTC ISO to IST input value YYYY-MM-DDTHH:mm
      const d = new Date(examSettings.exam_datetime);
      const istOffsetMs = 330 * 60 * 1000;
      const istDate = new Date(d.getTime() + istOffsetMs);
      setExamDateLocal(istDate.toISOString().slice(0, 16));
    } else {
      setExamDateLocal('');
    }
  }, [examSettings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSaving(true);
    setMsg(null);

    // Interpret datetime-local strictly as Asia/Kolkata (+05:30)
    const isoUtc = examDateLocal ? new Date(`${examDateLocal}:00+05:30`).toISOString() : null;

    if (examSettings?.id) {
      await supabase
        .from('exam_settings')
        .update({
          exam_name: examName.trim(),
          academic_year: academicYear.trim(),
          exam_datetime: isoUtc,
          motivational_heading: heading.trim(),
          motivational_subtext: subtext.trim(),
          timezone: 'Asia/Kolkata',
          updated_by: user?.id ?? null,
        })
        .eq('id', examSettings.id);
    } else {
      await supabase.from('exam_settings').insert({
        exam_name: examName.trim(),
        academic_year: academicYear.trim(),
        exam_datetime: isoUtc,
        motivational_heading: heading.trim(),
        motivational_subtext: subtext.trim(),
        timezone: 'Asia/Kolkata',
        is_active: true,
        updated_by: user?.id ?? null,
      });
    }

    setSaving(false);
    setMsg('Official Board Exam Settings updated (Asia/Kolkata).');
    await refresh();
  };

  const handleClearDate = async () => {
    if (!supabase || !examSettings?.id) return;
    await supabase.from('exam_settings').update({ exam_datetime: null }).eq('id', examSettings.id);
    setExamDateLocal('');
    setMsg('Exam date cleared (awaiting official timetable).');
    await refresh();
  };

  return (
    <div className="max-w-2xl space-y-6">
      <form onSubmit={handleSave} className="card-surface p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-academy-navy flex items-center gap-2">
              <CalendarClock className="h-5 w-5 text-academy-green" />
              Official Board Exam Settings (Asia/Kolkata)
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Configure the verified GSEB Standard 10 2027 Examination date and time. All student
              countdown widgets update in real time.
            </p>
          </div>
        </div>

        {msg && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
            <CheckCircle2 className="h-4 w-4 text-academy-green" />
            {msg}
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
            Examination Title
          </label>
          <input
            type="text"
            required
            value={examName}
            onChange={(e) => setExamName(e.target.value)}
            className="input-field"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
              Official Exam Date & Time (IST)
            </label>
            <input
              type="datetime-local"
              value={examDateLocal}
              onChange={(e) => setExamDateLocal(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
              Academic Year
            </label>
            <input
              type="text"
              required
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
            Dashboard Countdown Heading
          </label>
          <input
            type="text"
            required
            value={heading}
            onChange={(e) => setHeading(e.target.value)}
            className="input-field"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
            Motivational Text
          </label>
          <input
            type="text"
            required
            value={subtext}
            onChange={(e) => setSubtext(e.target.value)}
            className="input-field"
          />
        </div>

        <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 border border-slate-200">
          Current Configured IST Target:{' '}
          <strong>
            {examSettings?.exam_datetime
              ? formatISTDateTime(examSettings.exam_datetime)
              : 'Not Configured Yet'}
          </strong>
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={saving} className="btn-green">
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Exam Settings'}
          </button>
          {examSettings?.exam_datetime && (
            <button type="button" onClick={handleClearDate} className="btn-outline">
              <RotateCcw className="h-4 w-4" />
              Clear Date
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
