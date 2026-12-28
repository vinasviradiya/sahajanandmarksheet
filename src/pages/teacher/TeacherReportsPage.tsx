import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Download, MessageSquarePlus } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { downloadParentProgressReportPdf } from '../../lib/pdfGenerator';
import type { StaffOutletContext } from './TeacherShell';

export const TeacherReportsPage: React.FC = () => {
  const { user } = useAuth();
  const {
    students,
    subjects,
    chapters,
    marksheets,
    dailyGoals,
    chapterProgress,
    testResults,
    remarks,
    refresh,
  } = useOutletContext<StaffOutletContext>();

  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || '');
  const [remarkText, setRemarkText] = useState('');
  const [suggestionText, setSuggestionText] = useState('');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const activeId = selectedStudentId || students[0]?.id || '';
  const student = students.find((s) => s.id === activeId);
  const studentRemarks = remarks.filter((r) => r.student_id === activeId);

  const handleSaveRemark = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !user || !activeId || !remarkText.trim()) return;
    await supabase.from('teacher_remarks').insert({
      student_id: activeId,
      teacher_id: user.id,
      academic_year: student?.academic_year || '2026-27',
      remark_text: remarkText.trim(),
      improvement_suggestion: suggestionText.trim() || null,
    });
    setRemarkText('');
    setSuggestionText('');
    setSavedMsg('Teacher remark saved for parent progress report.');
    await refresh();
  };

  const handleDownloadParentReport = async () => {
    if (!student) return;
    const ms = marksheets.find((m) => m.student_id === student.id);
    const sGoals = dailyGoals.filter((g) => g.student_id === student.id);
    const sDone = sGoals.filter((g) => g.is_completed).length;
    const goalRate = sGoals.length > 0 ? Math.round((sDone / sGoals.length) * 100) : 0;

    const sProg = chapterProgress.filter((p) => p.student_id === student.id);
    const sChapsDone = sProg.filter((p) => p.status === 'completed').length;
    const sylRate = chapters.length > 0 ? Math.round((sChapsDone / chapters.length) * 100) : 0;

    const sTests = testResults.filter((t) => t.student_id === student.id);
    const avgPct =
      sTests.length > 0
        ? Math.round(
            sTests.reduce((sum, r) => sum + (r.marks_obtained / r.max_marks) * 100, 0) /
              sTests.length
          )
        : null;

    const weakSubjects: string[] = [];
    const subjectSummary = subjects.map((subj) => {
      const tItem = ms?.items?.find((i) => i.subject_id === subj.id);
      const latest = sTests.find((t) => t.subject_id === subj.id);
      const latestPct = latest ? Math.round((latest.marks_obtained / latest.max_marks) * 100) : null;
      const targetPct = tItem
        ? Math.round((tItem.target_total_marks / tItem.max_marks) * 100)
        : ms?.target_percentage ?? 85;

      if (latestPct !== null && targetPct - latestPct >= 10) {
        weakSubjects.push(subj.name);
      }

      return {
        subjectName: subj.name,
        targetMarks: tItem ? `${tItem.target_total_marks} / ${tItem.max_marks}` : `${targetPct}%`,
        latestMarks: latest ? `${latest.marks_obtained} / ${latest.max_marks} (${latestPct}%)` : 'Pending',
        status:
          latestPct === null
            ? 'Awaiting Test'
            : latestPct >= targetPct
            ? 'On Target'
            : `Gap -${targetPct - latestPct}%`,
      };
    });

    await downloadParentProgressReportPdf({
      studentName: student.full_name,
      studentId: student.student_code,
      standard: student.school_class?.name || 'Standard 10',
      academicYear: student.academic_year || '2026-27',
      branchName: student.branch?.name,
      targetPercentage: ms?.target_percentage ?? 85,
      currentAveragePercent: avgPct,
      dailyGoalCompletionRate: goalRate,
      syllabusCompletionRate: sylRate,
      subjectSummary,
      weakSubjects,
      remarks: studentRemarks,
      suggestions: weakSubjects.map(
        (ws) => `Focus daily 30-45 mins on ${ws} revision and practice tests.`
      ),
    });
  };

  return (
    <div className="space-y-6">
      <div className="card-surface p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-academy-navy">
            Student Remarks & Parent PDF Reports
          </h2>
          <p className="text-sm text-slate-600">
            Add official faculty remarks and export A4 Parent Progress Reports.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={activeId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className="input-field w-64"
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.full_name} ({s.student_code || s.email})
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={!student}
            onClick={handleDownloadParentReport}
            className="btn-green"
          >
            <Download className="h-4 w-4" />
            Download Parent PDF
          </button>
        </div>
      </div>

      {savedMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-900">
          {savedMsg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleSaveRemark} className="card-surface p-5 space-y-4">
          <h3 className="font-extrabold text-academy-navy flex items-center gap-2">
            <MessageSquarePlus className="h-5 w-5 text-academy-green" />
            Add Teacher Remark
          </h3>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">
              Performance Observation *
            </label>
            <textarea
              rows={3}
              required
              value={remarkText}
              onChange={(e) => setRemarkText(e.target.value)}
              placeholder="e.g. Consistent in Algebra; needs faster calculation in Science numericals."
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">
              Improvement Suggestion
            </label>
            <input
              type="text"
              value={suggestionText}
              onChange={(e) => setSuggestionText(e.target.value)}
              placeholder="e.g. Complete 2 timed chapter tests every weekend"
              className="input-field"
            />
          </div>
          <button type="submit" disabled={!activeId} className="btn-primary">
            Save Remark
          </button>
        </form>

        <div className="card-surface p-5 space-y-3">
          <h3 className="font-extrabold text-academy-navy">
            Remarks History ({studentRemarks.length})
          </h3>
          {studentRemarks.length === 0 ? (
            <p className="text-sm text-slate-500">No remarks added for this student yet.</p>
          ) : (
            studentRemarks.map((r) => (
              <div key={r.id} className="rounded-xl border border-slate-200 p-3 text-sm">
                <p className="font-semibold text-slate-900">{r.remark_text}</p>
                {r.improvement_suggestion && (
                  <p className="mt-1 text-xs text-academy-emerald">
                    Suggestion: {r.improvement_suggestion}
                  </p>
                )}
                <p className="mt-1 text-[11px] text-slate-400">
                  {new Date(r.created_at).toLocaleDateString('en-IN')}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
