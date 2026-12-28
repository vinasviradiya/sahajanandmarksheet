import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { BookOpen, Plus, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { StaffOutletContext } from './TeacherShell';

export const TeacherSyllabusPage: React.FC = () => {
  const { subjects, chapters, refresh } = useOutletContext<StaffOutletContext>();
  const [subjectId, setSubjectId] = useState(subjects[0]?.id || '');
  const [chapterNumber, setChapterNumber] = useState(1);
  const [title, setTitle] = useState('');
  const [estimatedHours, setEstimatedHours] = useState(3);
  const [weightage, setWeightage] = useState(6);
  const [saving, setSaving] = useState(false);

  const activeSubjectId = subjectId || subjects[0]?.id || '';

  const handleAddChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !activeSubjectId || !title.trim()) return;
    setSaving(true);
    await supabase.from('chapters').insert({
      subject_id: activeSubjectId,
      chapter_number: chapterNumber,
      title: title.trim(),
      estimated_hours: estimatedHours,
      weightage_marks: weightage,
      display_order: chapterNumber,
      is_published: true,
    });
    setTitle('');
    setChapterNumber((n) => n + 1);
    setSaving(false);
    await refresh();
  };

  const handleDeleteChapter = async (id: string) => {
    if (!supabase) return;
    await supabase.from('chapters').delete().eq('id', id);
    await refresh();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <form onSubmit={handleAddChapter} className="card-surface p-5 space-y-4">
          <h2 className="text-lg font-extrabold text-academy-navy flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-academy-green" />
            Add Syllabus Chapter
          </h2>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">Subject</label>
            <select
              value={activeSubjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="input-field"
              required
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Chapter No.</label>
              <input
                type="number"
                min={1}
                value={chapterNumber}
                onChange={(e) => setChapterNumber(Number(e.target.value))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Weightage Marks</label>
              <input
                type="number"
                min={0}
                value={weightage}
                onChange={(e) => setWeightage(Number(e.target.value))}
                className="input-field"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">Chapter Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Quadratic Equations"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">Est. Study Hours</label>
            <input
              type="number"
              min={0.5}
              step={0.5}
              value={estimatedHours}
              onChange={(e) => setEstimatedHours(Number(e.target.value))}
              className="input-field"
            />
          </div>
          <button type="submit" disabled={saving || !activeSubjectId} className="btn-green w-full">
            <Plus className="h-4 w-4" />
            {saving ? 'Adding...' : 'Add Chapter'}
          </button>
        </form>
      </div>

      <div className="lg:col-span-8 card-surface p-5">
        <h3 className="text-lg font-extrabold text-academy-navy">
          Configured Chapters ({chapters.length})
        </h3>
        <div className="mt-4 divide-y divide-slate-200">
          {chapters.map((c) => {
            const subj = subjects.find((s) => s.id === c.subject_id);
            return (
              <div key={c.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <span className="text-xs font-bold text-academy-green">{subj?.name}</span>
                  <p className="font-bold text-academy-navy">
                    Ch {c.chapter_number}: {c.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    Weightage: {c.weightage_marks} marks • Est: {c.estimated_hours} hrs
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteChapter(c.id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
