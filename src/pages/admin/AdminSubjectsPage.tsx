import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { BookMarked, Plus, Trash2, Edit3 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Subject } from '../../types/database';
import type { StaffOutletContext } from '../teacher/TeacherShell';

export const AdminSubjectsPage: React.FC = () => {
  const { subjects, classes, boards, refresh } = useOutletContext<StaffOutletContext>();

  const defaultClassId = classes.find((c) => c.standard_number === 10)?.id || classes[0]?.id || '';
  const defaultBoardId = boards.find((b) => b.code === 'GSEB')?.id || boards[0]?.id || '';

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [classId, setClassId] = useState(defaultClassId);
  const [boardId, setBoardId] = useState(defaultBoardId);
  const [maxMarks, setMaxMarks] = useState(100);
  const [theoryMax, setTheoryMax] = useState(80);
  const [internalMax, setInternalMax] = useState(20);
  const [passingMarks, setPassingMarks] = useState(33);
  const [hasPractical, setHasPractical] = useState(false);
  const [assessmentRule, setAssessmentRule] = useState('');
  const [academicYear, setAcademicYear] = useState('2026-27');
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setCode('');
    setMaxMarks(100);
    setTheoryMax(80);
    setInternalMax(20);
    setPassingMarks(33);
    setHasPractical(false);
    setAssessmentRule('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    const cId = classId || defaultClassId;
    const bId = boardId || defaultBoardId;
    if (!cId || !bId || !name.trim() || !code.trim()) return;

    setSaving(true);
    const payload = {
      class_id: cId,
      board_id: bId,
      name: name.trim(),
      code: code.trim().toUpperCase(),
      max_marks: maxMarks,
      theory_max_marks: theoryMax,
      internal_max_marks: internalMax,
      passing_marks: passingMarks,
      has_practical: hasPractical,
      assessment_rule: assessmentRule.trim() || null,
      academic_year: academicYear.trim(),
      is_active: true,
    };

    if (editingId) {
      await supabase.from('subjects').update(payload).eq('id', editingId);
    } else {
      await supabase
        .from('subjects')
        .insert({ ...payload, display_order: subjects.length + 1 });
    }
    setSaving(false);
    resetForm();
    await refresh();
  };

  const handleEdit = (s: Subject) => {
    setEditingId(s.id);
    setName(s.name);
    setCode(s.code);
    setClassId(s.class_id);
    setBoardId(s.board_id);
    setMaxMarks(s.max_marks);
    setTheoryMax(s.theory_max_marks);
    setInternalMax(s.internal_max_marks);
    setPassingMarks(s.passing_marks);
    setHasPractical(s.has_practical);
    setAssessmentRule(s.assessment_rule || '');
    setAcademicYear(s.academic_year);
  };

  const handleDelete = async (id: string) => {
    if (!supabase) return;
    await supabase.from('subjects').delete().eq('id', id);
    await refresh();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <form onSubmit={handleSave} className="card-surface p-5 space-y-4">
          <h2 className="text-lg font-extrabold text-academy-navy flex items-center gap-2">
            <BookMarked className="h-5 w-5 text-academy-green" />
            {editingId ? 'Edit Subject & Exam Rule' : 'Configure Subject Scheme'}
          </h2>
          <p className="text-xs text-slate-600">
            Configure official subjects, max marks, theory/internal split, and assessment rules.
            Target Marksheet Generator dynamically uses these values.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Subject Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Mathematics"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Subject Code *</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. MATH10"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Standard</label>
              <select
                value={classId || defaultClassId}
                onChange={(e) => setClassId(e.target.value)}
                className="input-field"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Board</label>
              <select
                value={boardId || defaultBoardId}
                onChange={(e) => setBoardId(e.target.value)}
                className="input-field"
              >
                {boards.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.code}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-600">Max Marks</label>
              <input
                type="number"
                min={1}
                value={maxMarks}
                onChange={(e) => setMaxMarks(Number(e.target.value))}
                className="input-field px-2"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-600">Theory</label>
              <input
                type="number"
                min={0}
                value={theoryMax}
                onChange={(e) => setTheoryMax(Number(e.target.value))}
                className="input-field px-2"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-600">Internal/Prac</label>
              <input
                type="number"
                min={0}
                value={internalMax}
                onChange={(e) => setInternalMax(Number(e.target.value))}
                className="input-field px-2"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-600">Passing</label>
              <input
                type="number"
                min={0}
                value={passingMarks}
                onChange={(e) => setPassingMarks(Number(e.target.value))}
                className="input-field px-2"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={hasPractical}
              onChange={(e) => setHasPractical(e.target.checked)}
              className="rounded border-slate-300"
            />
            Includes Practical / Internal Assessment Component
          </label>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">
              Official Assessment Rule
            </label>
            <input
              type="text"
              value={assessmentRule}
              onChange={(e) => setAssessmentRule(e.target.value)}
              placeholder="e.g. Board Theory + School Internal Evaluation"
              className="input-field"
            />
          </div>

          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="btn-green flex-1">
              <Plus className="h-4 w-4" />
              {editingId ? 'Update Subject' : 'Add Subject'}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="btn-outline">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="lg:col-span-7 card-surface p-5">
        <h3 className="text-lg font-extrabold text-academy-navy mb-4">
          Configured Examination Subjects ({subjects.length})
        </h3>
        {subjects.length === 0 ? (
          <p className="text-sm text-slate-500">
            No subjects configured yet. Add each official Standard 10 subject using the form.
          </p>
        ) : (
          <div className="divide-y divide-slate-200">
            {subjects.map((s) => (
              <div key={s.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-bold text-academy-navy">
                    {s.name}{' '}
                    <span className="text-xs font-semibold text-slate-400">({s.code})</span>
                  </p>
                  <p className="text-xs text-slate-600">
                    Max: <strong>{s.max_marks}</strong> (Theory: {s.theory_max_marks}, Internal:{' '}
                    {s.internal_max_marks}) • Passing: {s.passing_marks}
                  </p>
                  {s.assessment_rule && (
                    <p className="text-[11px] text-academy-emerald">{s.assessment_rule}</p>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleEdit(s)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(s.id)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
