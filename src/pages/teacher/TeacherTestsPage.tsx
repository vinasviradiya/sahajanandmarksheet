import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { ClipboardList, Plus, Save } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { TEST_TYPES } from '../../lib/constants';
import type { TestType } from '../../types/database';
import type { StaffOutletContext } from './TeacherShell';

export const TeacherTestsPage: React.FC = () => {
  const { user } = useAuth();
  const { subjects, students, tests, testResults, refresh } =
    useOutletContext<StaffOutletContext>();

  const [testTitle, setTestTitle] = useState('');
  const [testType, setTestType] = useState<TestType>('Chapter Test');
  const [testSubjectId, setTestSubjectId] = useState(subjects[0]?.id || '');
  const [testDate, setTestDate] = useState(new Date().toISOString().slice(0, 10));
  const [maxMarks, setMaxMarks] = useState(50);

  // Marks entry
  const [selectedTestId, setSelectedTestId] = useState(tests[0]?.id || '');
  const [studentId, setStudentId] = useState(students[0]?.id || '');
  const [resultSubjectId, setResultSubjectId] = useState(subjects[0]?.id || '');
  const [marksObtained, setMarksObtained] = useState(0);
  const [remarks, setRemarks] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  const handleCreateTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !user || !testTitle.trim()) return;
    const { data } = await supabase
      .from('tests')
      .insert({
        title: testTitle.trim(),
        test_type: testType,
        subject_id: testSubjectId || null,
        test_date: testDate,
        max_marks: maxMarks,
        created_by: user.id,
      })
      .select('*')
      .single();

    setTestTitle('');
    if (data) setSelectedTestId(data.id);
    setMsg('Test created! Now enter student marks below.');
    await refresh();
  };

  const handleSaveMark = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !user) return;
    const activeTestId = selectedTestId || tests[0]?.id;
    const activeStudentId = studentId || students[0]?.id;
    const activeSubjectId = resultSubjectId || subjects[0]?.id;
    const testObj = tests.find((t) => t.id === activeTestId);
    if (!activeTestId || !activeStudentId || !activeSubjectId) return;

    await supabase.from('test_results').upsert(
      {
        test_id: activeTestId,
        student_id: activeStudentId,
        subject_id: activeSubjectId,
        marks_obtained: marksObtained,
        max_marks: testObj?.max_marks ?? maxMarks,
        remarks: remarks.trim() || null,
        entered_by: user.id,
      },
      { onConflict: 'test_id,student_id,subject_id' }
    );

    await supabase.from('notifications').insert({
      user_id: activeStudentId,
      title: `New Test Result: ${testObj?.title || 'Test'}`,
      message: `Marks recorded: ${marksObtained} / ${testObj?.max_marks ?? maxMarks}`,
      notification_type: 'test',
    });

    setRemarks('');
    setMsg('Student marks saved and published to student portal.');
    await refresh();
  };

  return (
    <div className="space-y-6">
      {msg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-900">
          {msg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Create Test */}
        <form onSubmit={handleCreateTest} className="card-surface p-5 space-y-4">
          <h2 className="text-lg font-extrabold text-academy-navy flex items-center gap-2">
            <Plus className="h-5 w-5 text-academy-green" />
            Create Assessment / Test
          </h2>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">Test Title *</label>
            <input
              type="text"
              required
              value={testTitle}
              onChange={(e) => setTestTitle(e.target.value)}
              placeholder="e.g. Weekly Maths Test – Ch 1 & 2"
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Test Type</label>
              <select
                value={testType}
                onChange={(e) => setTestType(e.target.value as TestType)}
                className="input-field"
              >
                {TEST_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Subject</label>
              <select
                value={testSubjectId}
                onChange={(e) => setTestSubjectId(e.target.value)}
                className="input-field"
              >
                <option value="">Multi-Subject</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Test Date</label>
              <input
                type="date"
                value={testDate}
                onChange={(e) => setTestDate(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Max Marks</label>
              <input
                type="number"
                min={5}
                max={200}
                value={maxMarks}
                onChange={(e) => setMaxMarks(Number(e.target.value))}
                className="input-field"
              />
            </div>
          </div>
          <button type="submit" className="btn-primary w-full">
            Create Test
          </button>
        </form>

        {/* Enter Marks */}
        <form onSubmit={handleSaveMark} className="card-surface p-5 space-y-4">
          <h2 className="text-lg font-extrabold text-academy-navy flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-academy-green" />
            Enter Student Marks
          </h2>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">Select Test *</label>
            <select
              value={selectedTestId || tests[0]?.id || ''}
              onChange={(e) => setSelectedTestId(e.target.value)}
              className="input-field"
              required
            >
              {tests.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title} ({t.test_type} • Max {t.max_marks})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Student *</label>
              <select
                value={studentId || students[0]?.id || ''}
                onChange={(e) => setStudentId(e.target.value)}
                className="input-field"
                required
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.full_name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Subject *</label>
              <select
                value={resultSubjectId || subjects[0]?.id || ''}
                onChange={(e) => setResultSubjectId(e.target.value)}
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
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Marks Obtained</label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={marksObtained}
                onChange={(e) => setMarksObtained(Number(e.target.value))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Remarks</label>
              <input
                type="text"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Good speed / revise formulas"
                className="input-field"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={tests.length === 0 || students.length === 0}
            className="btn-green w-full"
          >
            <Save className="h-4 w-4" />
            Save Marks
          </button>
        </form>
      </div>

      {/* Results Ledger */}
      <div className="card-surface p-5 overflow-x-auto">
        <h3 className="text-base font-extrabold text-academy-navy mb-3">
          Recent Entered Results ({testResults.length})
        </h3>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-600">
              <th className="px-4 py-2.5">Student</th>
              <th className="px-4 py-2.5">Test</th>
              <th className="px-4 py-2.5">Subject</th>
              <th className="px-4 py-2.5">Score</th>
              <th className="px-4 py-2.5">Remarks</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {testResults.slice(0, 30).map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-2.5 font-bold text-academy-navy">
                  {r.student?.full_name || 'Student'}
                </td>
                <td className="px-4 py-2.5">{r.test?.title || '-'}</td>
                <td className="px-4 py-2.5">{r.subject?.name || '-'}</td>
                <td className="px-4 py-2.5 font-bold">
                  {r.marks_obtained} / {r.max_marks}
                </td>
                <td className="px-4 py-2.5 text-xs text-slate-600">{r.remarks || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
