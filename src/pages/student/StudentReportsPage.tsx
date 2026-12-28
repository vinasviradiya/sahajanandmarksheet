import React, { useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Award, Download, Flame, FileText, Trophy, CheckCircle2, Lock } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { analyzeSubjectGaps } from '../../lib/smartPlanner';
import {
  downloadDailyStudyReportPdf,
  downloadGoalMarksheetPdf,
  downloadParentProgressReportPdf,
  downloadSubjectTestReportPdf,
  downloadWeeklyPerformancePdf,
} from '../../lib/pdfGenerator';
import type { StudentOutletContext } from './StudentShell';

export const StudentReportsPage: React.FC = () => {
  const { profile } = useAuth();
  const {
    subjects,
    chapters,
    marksheet,
    dailyGoals,
    chapterProgress,
    testResults,
    teacherRemarks,
    allAchievements,
    earnedAchievements,
  } = useOutletContext<StudentOutletContext>();

  const earnedMap = useMemo(
    () => new Map(earnedAchievements.map((ea) => [ea.achievement_id, ea])),
    [earnedAchievements]
  );

  const today = new Date().toISOString().slice(0, 10);
  const todaysGoals = dailyGoals.filter((g) => g.assigned_date === today);
  const completedGoalsCount = dailyGoals.filter((g) => g.is_completed).length;
  const dailyCompletionRate =
    dailyGoals.length > 0 ? Math.round((completedGoalsCount / dailyGoals.length) * 100) : 0;

  const completedChapters = chapterProgress.filter((p) => p.status === 'completed').length;
  const syllabusCompletionRate =
    chapters.length > 0 ? Math.round((completedChapters / chapters.length) * 100) : 0;

  const currentAveragePercent =
    testResults.length > 0
      ? Math.round(
          testResults.reduce((s, r) => s + (r.marks_obtained / r.max_marks) * 100, 0) /
            testResults.length
        )
      : null;

  const gaps = useMemo(
    () =>
      analyzeSubjectGaps({
        targetPercentage: marksheet?.target_percentage ?? 85,
        targetItems: marksheet?.items ?? [],
        subjects,
        chapters,
        chapterProgress,
        testResults,
        existingGoalsToday: todaysGoals,
        previousCompletionRate: dailyCompletionRate,
        remainingExamDays: null,
        dailyStudyMinutes: profile?.daily_study_minutes ?? 180,
      }),
    [
      marksheet,
      subjects,
      chapters,
      chapterProgress,
      testResults,
      todaysGoals,
      dailyCompletionRate,
      profile?.daily_study_minutes,
    ]
  );

  const weakSubjects = gaps.filter((g) => g.severity !== 'on_track').map((g) => g.subject_name);

  const handleParentPdf = async () => {
    const subjectSummary = subjects.map((subj) => {
      const target = marksheet?.items?.find((i) => i.subject_id === subj.id);
      const latest = [...testResults]
        .filter((t) => t.subject_id === subj.id)
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0];

      const latestPct = latest ? Math.round((latest.marks_obtained / latest.max_marks) * 100) : null;
      const targetPct = target
        ? Math.round((target.target_total_marks / target.max_marks) * 100)
        : marksheet?.target_percentage ?? 85;

      return {
        subjectName: subj.name,
        targetMarks: target ? `${target.target_total_marks} / ${target.max_marks}` : `${targetPct}%`,
        latestMarks: latest ? `${latest.marks_obtained} / ${latest.max_marks} (${latestPct}%)` : 'Pending',
        status:
          latestPct === null
            ? 'Awaiting Test'
            : latestPct >= targetPct
            ? 'On Target'
            : `Needs +${targetPct - latestPct}%`,
      };
    });

    await downloadParentProgressReportPdf({
      studentName: profile?.full_name || 'Student',
      studentId: profile?.student_code,
      standard: profile?.school_class?.name || 'Standard 10',
      academicYear: profile?.academic_year || '2026-27',
      branchName: profile?.branch?.name,
      targetPercentage: marksheet?.target_percentage ?? 85,
      currentAveragePercent,
      dailyGoalCompletionRate: dailyCompletionRate,
      syllabusCompletionRate,
      subjectSummary,
      weakSubjects,
      remarks: teacherRemarks,
      suggestions: weakSubjects.map(
        (ws) => `Allocate extra 30-45 minutes daily revision & practice tests for ${ws}.`
      ),
    });
  };

  return (
    <div className="space-y-6">
      {/* 5 Official PDF Downloads */}
      <div className="card-surface p-5 sm:p-6">
        <h2 className="text-xl font-extrabold text-academy-navy flex items-center gap-2">
          <FileText className="h-5 w-5 text-academy-green" />
          Download Official A4 PDF Reports
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Every PDF includes Sahajanand Academy branding, your student details, and contact support.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <button
            type="button"
            disabled={!marksheet}
            onClick={() =>
              marksheet &&
              downloadGoalMarksheetPdf({
                studentName: marksheet.student_name,
                studentId: profile?.student_code,
                standard: profile?.school_class?.name || 'Standard 10',
                boardName: profile?.board?.code || 'GSEB',
                academicYear: marksheet.academic_year,
                branchName: profile?.branch?.name,
                targetPercentage: marksheet.target_percentage,
                totalTargetMarks: marksheet.total_target_marks,
                totalMaxMarks: marksheet.total_max_marks,
                items: marksheet.items ?? [],
              })
            }
            className="btn-primary justify-between"
          >
            <span>1. Goal Marksheet PDF</span>
            <Download className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() =>
              downloadDailyStudyReportPdf({
                studentName: profile?.full_name || 'Student',
                studentId: profile?.student_code,
                standard: profile?.school_class?.name || 'Standard 10',
                academicYear: profile?.academic_year || '2026-27',
                branchName: profile?.branch?.name,
                dateLabel: today,
                goals: todaysGoals,
              })
            }
            className="btn-outline justify-between"
          >
            <span>2. Daily Study Report PDF</span>
            <Download className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() =>
              downloadWeeklyPerformancePdf({
                studentName: profile?.full_name || 'Student',
                studentId: profile?.student_code,
                standard: profile?.school_class?.name || 'Standard 10',
                academicYear: profile?.academic_year || '2026-27',
                branchName: profile?.branch?.name,
                weeklyGoals: dailyGoals.slice(0, 30),
                recentTests: testResults.slice(-10),
              })
            }
            className="btn-outline justify-between"
          >
            <span>3. Weekly Performance PDF</span>
            <Download className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() =>
              downloadSubjectTestReportPdf({
                studentName: profile?.full_name || 'Student',
                studentId: profile?.student_code,
                standard: profile?.school_class?.name || 'Standard 10',
                academicYear: profile?.academic_year || '2026-27',
                branchName: profile?.branch?.name,
                testResults,
                targetItems: marksheet?.items ?? [],
              })
            }
            className="btn-outline justify-between"
          >
            <span>4. Subject Test Report PDF</span>
            <Download className="h-4 w-4" />
          </button>

          <button type="button" onClick={handleParentPdf} className="btn-green justify-between">
            <span>5. Parent Progress Report PDF</span>
            <Download className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Parent Report Preview */}
      <div className="card-surface p-5 sm:p-6 space-y-4">
        <h3 className="text-lg font-extrabold text-academy-navy">
          Parent-Friendly Progress Summary
        </h3>
        <div className="grid gap-4 sm:grid-cols-4">
          <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200">
            <p className="text-xs font-bold text-slate-500">Target %</p>
            <p className="mt-1 text-2xl font-extrabold text-academy-navy">
              {marksheet ? `${marksheet.target_percentage}%` : 'Not Set'}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200">
            <p className="text-xs font-bold text-slate-500">Current Test Avg</p>
            <p className="mt-1 text-2xl font-extrabold text-academy-navy">
              {currentAveragePercent !== null ? `${currentAveragePercent}%` : 'N/A'}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200">
            <p className="text-xs font-bold text-slate-500">Daily Goal Rate</p>
            <p className="mt-1 text-2xl font-extrabold text-academy-green">{dailyCompletionRate}%</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200">
            <p className="text-xs font-bold text-slate-500">Syllabus Progress</p>
            <p className="mt-1 text-2xl font-extrabold text-academy-green">
              {syllabusCompletionRate}%
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 p-4">
          <h4 className="text-sm font-bold text-academy-navy">Teacher Remarks</h4>
          {teacherRemarks.length === 0 ? (
            <p className="mt-1 text-xs text-slate-500">
              No teacher remarks recorded yet. Faculty notes will appear here after test evaluations.
            </p>
          ) : (
            <ul className="mt-2 space-y-2 text-sm text-slate-700">
              {teacherRemarks.map((r) => (
                <li key={r.id} className="border-l-2 border-academy-green pl-3">
                  <p className="font-medium">{r.remark_text}</p>
                  {r.improvement_suggestion && (
                    <p className="text-xs text-slate-500">Suggestion: {r.improvement_suggestion}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Achievements & Streak */}
      <div className="card-surface p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-extrabold text-academy-navy flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-500" />
            Achievements & Motivation Badges
          </h3>
          <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3.5 py-1 text-xs font-bold text-orange-700 border border-orange-200">
            <Flame className="h-4 w-4" />
            {profile?.streak_days ?? 0}-Day Study Streak
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {allAchievements.map((badge) => {
            const earned = earnedMap.get(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-2xl border p-4 transition ${
                  earned
                    ? 'border-emerald-200 bg-emerald-50/60'
                    : 'border-slate-200 bg-slate-50 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Award
                    className={`h-6 w-6 ${earned ? 'text-academy-green' : 'text-slate-400'}`}
                  />
                  {earned ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-academy-emerald">
                      <CheckCircle2 className="h-3 w-3" />
                      Earned
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                      <Lock className="h-3 w-3" />
                      Locked
                    </span>
                  )}
                </div>
                <p className="mt-2 font-bold text-academy-navy">{badge.title}</p>
                <p className="mt-1 text-xs text-slate-600">{badge.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
