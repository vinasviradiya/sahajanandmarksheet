import React, { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Target,
  Download,
  Printer,
  Save,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { AcademyLogo } from '../../components/common/AcademyLogo';
import { TARGET_PERCENTAGE_OPTIONS } from '../../lib/constants';
import { distributeTargetMarks, validateMarksheetItem } from '../../lib/marksheetEngine';
import { saveTargetMarksheet } from '../../lib/dataService';
import { downloadGoalMarksheetPdf } from '../../lib/pdfGenerator';
import type { TargetMarksheetItem } from '../../types/database';
import type { StudentOutletContext } from './StudentShell';

export const GoalMarksheetPage: React.FC = () => {
  const { user, profile } = useAuth();
  const { subjects, marksheet, testResults, refresh, loading } =
    useOutletContext<StudentOutletContext>();

  const [studentName, setStudentName] = useState('');
  const [academicYear, setAcademicYear] = useState('2026-27');
  const [selectedPreset, setSelectedPreset] = useState<string>('85%');
  const [customPercentage, setCustomPercentage] = useState<number>(85);
  const [customTotalMarks, setCustomTotalMarks] = useState<string>('');
  const [items, setItems] = useState<TargetMarksheetItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const totalConfiguredMaxMarks = useMemo(
    () => subjects.filter((s) => s.is_active).reduce((sum, s) => sum + s.max_marks, 0),
    [subjects]
  );

  useEffect(() => {
    setStudentName(marksheet?.student_name || profile?.full_name || '');
    setAcademicYear(marksheet?.academic_year || profile?.academic_year || '2026-27');
  }, [marksheet, profile]);

  useEffect(() => {
    if (subjects.length === 0) return;

    if (marksheet && marksheet.items && marksheet.items.length > 0) {
      setSelectedPreset(marksheet.target_preset || '85%');
      setCustomPercentage(marksheet.target_percentage);
      // Merge with any newly configured subjects
      const existingMap = new Map(marksheet.items.map((i) => [i.subject_id, i]));
      const merged: TargetMarksheetItem[] = subjects
        .filter((s) => s.is_active)
        .map((s) => {
          const existing = existingMap.get(s.id);
          if (existing) {
            return {
              ...existing,
              subject_name: s.name,
              max_marks: s.max_marks,
              theory_max_marks: s.theory_max_marks,
              internal_max_marks: s.internal_max_marks,
              target_total_marks: Math.min(s.max_marks, existing.target_total_marks),
            };
          }
          const distributed = distributeTargetMarks([s], marksheet.target_percentage).items[0];
          return distributed;
        });
      setItems(merged);
    } else {
      const dist = distributeTargetMarks(subjects, 85);
      setItems(dist.items);
    }
  }, [subjects, marksheet]);

  const handleSelectPreset = (preset: string) => {
    setSelectedPreset(preset);
    if (preset === 'Custom') return;
    const pct = Number(preset.replace('%', ''));
    setCustomPercentage(pct);
    setCustomTotalMarks('');
    const dist = distributeTargetMarks(subjects, pct);
    setItems(dist.items);
  };

  const handleApplyCustom = () => {
    const customMarksNum = customTotalMarks ? Number(customTotalMarks) : undefined;
    const dist = distributeTargetMarks(subjects, customPercentage, customMarksNum);
    setItems(dist.items);
  };

  const handleSubjectMarksChange = (
    subjectId: string,
    field: 'theory' | 'internal',
    rawValue: string
  ) => {
    const val = Math.max(0, Number(rawValue) || 0);
    setItems((prev) =>
      prev.map((item) => {
        if (item.subject_id !== subjectId) return item;
        return validateMarksheetItem(
          item,
          field === 'theory' ? val : item.target_theory_marks,
          field === 'internal' ? val : item.target_internal_marks
        );
      })
    );
  };

  const totalTargetMarks = useMemo(
    () => items.reduce((sum, i) => sum + i.target_total_marks, 0),
    [items]
  );

  const computedPercentage = useMemo(() => {
    if (totalConfiguredMaxMarks <= 0) return 0;
    return Number(((totalTargetMarks / totalConfiguredMaxMarks) * 100).toFixed(2));
  }, [totalTargetMarks, totalConfiguredMaxMarks]);

  // Calculate remaining marks needed based on latest test average scaled to totalMaxMarks
  const latestBaseline = useMemo(() => {
    if (testResults.length === 0 || totalConfiguredMaxMarks === 0) return null;
    const avgRatio =
      testResults.reduce((sum, r) => sum + r.marks_obtained / r.max_marks, 0) / testResults.length;
    return Math.round(avgRatio * totalConfiguredMaxMarks);
  }, [testResults, totalConfiguredMaxMarks]);

  const remainingMarksNeeded =
    latestBaseline !== null ? Math.max(0, totalTargetMarks - latestBaseline) : totalTargetMarks;

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    setStatusMsg(null);
    try {
      await saveTargetMarksheet({
        studentId: user.id,
        studentName: studentName.trim() || profile?.full_name || 'Student',
        boardId: profile?.board_id ?? null,
        classId: profile?.class_id ?? null,
        academicYear,
        targetPreset: selectedPreset,
        targetPercentage: computedPercentage,
        totalMaxMarks: totalConfiguredMaxMarks,
        totalTargetMarks,
        items,
      });
      await refresh();
      setStatusMsg({ type: 'success', text: 'Target Goal Marksheet saved to your profile!' });
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save marksheet',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPdf = async () => {
    await downloadGoalMarksheetPdf({
      studentName: studentName || profile?.full_name || 'Student',
      studentId: profile?.student_code,
      standard: profile?.school_class?.name || 'Standard 10',
      boardName: profile?.board?.code || 'GSEB',
      academicYear,
      branchName: profile?.branch?.name,
      targetPercentage: computedPercentage,
      totalTargetMarks,
      totalMaxMarks: totalConfiguredMaxMarks,
      items,
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-academy-navy" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Configuration Controls */}
      <div className="no-print card-surface p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-academy-navy flex items-center gap-2">
              <Target className="h-5 w-5 text-academy-green" />
              Interactive Target Marksheet Generator
            </h2>
            <p className="text-sm text-slate-600">
              Select a target percentage or custom marks. Subjects & rules reflect Admin’s configured examination scheme.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={handleDownloadPdf} disabled={items.length === 0} className="btn-outline">
              <Download className="h-4 w-4" />
              Download PDF
            </button>
            <button type="button" onClick={() => window.print()} disabled={items.length === 0} className="btn-outline">
              <Printer className="h-4 w-4" />
              Print Marksheet
            </button>
            <button type="button" onClick={handleSave} disabled={saving || items.length === 0} className="btn-green">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Goal Marksheet'}
            </button>
          </div>
        </div>

        {statusMsg && (
          <div
            className={`flex items-center gap-2 rounded-xl p-3 text-sm ${
              statusMsg.type === 'success'
                ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}
          >
            {statusMsg.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-academy-green" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            {statusMsg.text}
          </div>
        )}

        {subjects.length === 0 ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
            <p className="font-bold">No Subjects Configured Yet</p>
            <p className="mt-1">
              Your Academy Admin needs to configure subjects, maximum marks, and assessment rules in{' '}
              <strong>Admin → Manage Subjects</strong>. Once configured, they appear here automatically.
            </p>
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-4">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                  Student Name
                </label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                  Standard & Board
                </label>
                <input
                  type="text"
                  readOnly
                  value={`${profile?.school_class?.name || 'Standard 10'} (${profile?.board?.code || 'GSEB'})`}
                  className="input-field bg-slate-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                  Academic Year
                </label>
                <input
                  type="text"
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  className="input-field"
                />
              </div>
            </div>

            {/* Target Percentage Presets */}
            <div>
              <label className="mb-2 block text-xs font-bold uppercase text-slate-600">
                Select Target Percentage
              </label>
              <div className="flex flex-wrap gap-2">
                {TARGET_PERCENTAGE_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSelectPreset(opt)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                      selectedPreset === opt
                        ? 'bg-academy-navy text-white shadow-sm'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {selectedPreset === 'Custom' && (
              <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3 items-end">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    Custom Target % (0–100)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={0.5}
                    value={customPercentage}
                    onChange={(e) => setCustomPercentage(Number(e.target.value))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    OR Custom Total Marks (Max {totalConfiguredMaxMarks})
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={totalConfiguredMaxMarks}
                    value={customTotalMarks}
                    onChange={(e) => setCustomTotalMarks(e.target.value)}
                    placeholder={`e.g. ${Math.round(totalConfiguredMaxMarks * 0.88)}`}
                    className="input-field"
                  />
                </div>
                <button type="button" onClick={handleApplyCustom} className="btn-primary">
                  <Sparkles className="h-4 w-4" />
                  Distribute Custom Target
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Digital Goal Marksheet Display */}
      {items.length > 0 && (
        <div className="print-container card-surface overflow-hidden">
          <div className="bg-academy-navy p-5 sm:p-6 text-white flex flex-wrap items-center justify-between gap-4 border-b-4 border-academy-green">
            <AcademyLogo darkText={false} />
            <div className="text-right">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                Digital Goal Marksheet
              </p>
              <p className="text-lg font-extrabold">
                {profile?.school_class?.name || 'Standard 10'} • {profile?.board?.code || 'GSEB'} (
                {academicYear})
              </p>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-6">
            <div className="grid gap-4 rounded-2xl bg-slate-50 p-4 sm:grid-cols-4 border border-slate-200">
              <div>
                <p className="text-[11px] font-bold uppercase text-slate-500">Student Name</p>
                <p className="font-bold text-academy-navy">{studentName || 'Student'}</p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase text-slate-500">Target Percentage</p>
                <p className="text-xl font-extrabold text-academy-green">{computedPercentage}%</p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase text-slate-500">Total Target Marks</p>
                <p className="text-xl font-extrabold text-academy-navy">
                  {totalTargetMarks} / {totalConfiguredMaxMarks}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase text-slate-500">
                  {latestBaseline !== null ? 'Marks Needed vs Current Avg' : 'Total Marks to Achieve'}
                </p>
                <p className="text-xl font-extrabold text-amber-600">
                  +{remainingMarksNeeded} Marks
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100/80 text-xs font-bold uppercase text-slate-600">
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3">Max Marks</th>
                    <th className="px-4 py-3">Theory Target</th>
                    <th className="px-4 py-3">Internal / Practical</th>
                    <th className="px-4 py-3">Target Total</th>
                    <th className="px-4 py-3">Target %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {items.map((item) => {
                    const subj = subjects.find((s) => s.id === item.subject_id);
                    const pct = Math.round((item.target_total_marks / item.max_marks) * 100);
                    return (
                      <tr key={item.subject_id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <p className="font-bold text-academy-navy">{item.subject_name}</p>
                          {subj?.assessment_rule && (
                            <p className="text-[11px] text-slate-500">{subj.assessment_rule}</p>
                          )}
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-700">{item.max_marks}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min={0}
                              max={item.theory_max_marks || item.max_marks}
                              value={item.target_theory_marks}
                              onChange={(e) =>
                                handleSubjectMarksChange(item.subject_id, 'theory', e.target.value)
                              }
                              className="w-20 rounded-lg border border-slate-300 px-2.5 py-1 text-sm font-bold text-academy-navy focus:border-academy-navy focus:outline-none"
                            />
                            <span className="text-xs text-slate-500">
                              / {item.theory_max_marks || item.max_marks}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          {item.internal_max_marks > 0 ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                min={0}
                                max={item.internal_max_marks}
                                value={item.target_internal_marks}
                                onChange={(e) =>
                                  handleSubjectMarksChange(
                                    item.subject_id,
                                    'internal',
                                    e.target.value
                                  )
                                }
                                className="w-20 rounded-lg border border-slate-300 px-2.5 py-1 text-sm font-bold text-academy-navy focus:border-academy-navy focus:outline-none"
                              />
                              <span className="text-xs text-slate-500">
                                / {item.internal_max_marks}
                              </span>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">N/A</span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-extrabold text-academy-navy">
                          {item.target_total_marks}
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-academy-emerald">
                            {pct}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="bg-academy-navy text-white font-bold">
                    <td className="px-4 py-3">GRAND TOTAL</td>
                    <td className="px-4 py-3">{totalConfiguredMaxMarks}</td>
                    <td className="px-4 py-3">-</td>
                    <td className="px-4 py-3">-</td>
                    <td className="px-4 py-3 text-emerald-300">{totalTargetMarks}</td>
                    <td className="px-4 py-3 text-emerald-300">{computedPercentage}%</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
