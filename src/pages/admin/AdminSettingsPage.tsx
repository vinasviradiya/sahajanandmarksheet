import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Settings, Save, Mail, CheckCircle2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { ACADEMY_BRAND } from '../../lib/constants';
import type { StaffOutletContext } from '../teacher/TeacherShell';

interface ContactMsgRow {
  id: string;
  name: string;
  email: string;
  mobile_number: string | null;
  branch_name: string | null;
  subject: string;
  message: string;
  status: string;
  created_at: string;
}

export const AdminSettingsPage: React.FC = () => {
  const { branding, refresh } = useOutletContext<StaffOutletContext>();

  const [academicYear, setAcademicYear] = useState(
    branding?.academic_year || ACADEMY_BRAND.defaultAcademicYear
  );
  const [heroBadge, setHeroBadge] = useState(
    branding?.hero_badge || 'GSEB Standard 10 • Board Exam 2027'
  );
  const [announcement, setAnnouncement] = useState(branding?.announcement || '');
  const [phone, setPhone] = useState(branding?.phone || ACADEMY_BRAND.phoneDisplay);
  const [messages, setMessages] = useState<ContactMsgRow[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (branding) {
      setAcademicYear(branding.academic_year);
      setHeroBadge(branding.hero_badge);
      setAnnouncement(branding.announcement);
      setPhone(branding.phone);
    }
  }, [branding]);

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20)
      .then(({ data }) => setMessages((data ?? []) as ContactMsgRow[]));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSaved(false);
    await supabase.from('website_settings').upsert(
      {
        setting_key: 'academy_branding',
        setting_value: {
          academy_name: ACADEMY_BRAND.name,
          tagline: ACADEMY_BRAND.tagline,
          phone,
          whatsapp: ACADEMY_BRAND.whatsappHref,
          academic_year: academicYear,
          hero_badge: heroBadge,
          announcement,
        },
      },
      { onConflict: 'setting_key' }
    );
    setSaved(true);
    await refresh();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="card-surface p-6 max-w-2xl space-y-4">
        <h2 className="text-xl font-extrabold text-academy-navy flex items-center gap-2">
          <Settings className="h-5 w-5 text-academy-green" />
          Website & Academic Year Settings
        </h2>

        {saved && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
            <CheckCircle2 className="h-4 w-4 text-academy-green" />
            Website settings updated!
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">Academic Year</label>
            <input
              type="text"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">Contact Number</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-slate-600">Hero Badge Text</label>
          <input
            type="text"
            value={heroBadge}
            onChange={(e) => setHeroBadge(e.target.value)}
            className="input-field"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-slate-600">
            Homepage Announcement
          </label>
          <textarea
            rows={3}
            value={announcement}
            onChange={(e) => setAnnouncement(e.target.value)}
            className="input-field"
          />
        </div>

        <button type="submit" className="btn-green">
          <Save className="h-4 w-4" />
          Save Website Settings
        </button>
      </form>

      <div className="card-surface p-6">
        <h3 className="text-lg font-extrabold text-academy-navy flex items-center gap-2 mb-4">
          <Mail className="h-5 w-5 text-academy-navy" />
          Recent Contact Inquiries ({messages.length})
        </h3>
        {messages.length === 0 ? (
          <p className="text-sm text-slate-500">No contact inquiries submitted yet.</p>
        ) : (
          <div className="divide-y divide-slate-200">
            {messages.map((m) => (
              <div key={m.id} className="py-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold text-academy-navy">
                    {m.name} ({m.email})
                  </p>
                  <span className="text-xs text-slate-500">{m.branch_name}</span>
                </div>
                <p className="font-semibold text-slate-700 mt-0.5">{m.subject}</p>
                <p className="text-xs text-slate-600 mt-0.5">{m.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
