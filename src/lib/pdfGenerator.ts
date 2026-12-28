import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ACADEMY_BRAND } from './constants';
import type {
  DailyGoal,
  TargetMarksheetItem,
  TeacherRemark,
  TestResult,
} from '../types/database';

/**
 * Loads /assets/sahajanand-logo.webp as PNG data URL preserving exact colors & proportions.
 */
async function loadLogoAsPngDataUrl(): Promise<{
  dataUrl: string;
  aspectRatio: number;
} | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 200;
        canvas.height = img.naturalHeight || 200;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0);
        const dataUrl = canvas.toDataURL('image/png');
        resolve({
          dataUrl,
          aspectRatio: canvas.width / canvas.height,
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = ACADEMY_BRAND.logoPath;
  });
}

async function applyAcademyHeader(
  doc: jsPDF,
  reportTitle: string,
  studentDetails: {
    name: string;
    studentId?: string | null;
    standard: string;
    academicYear: string;
    branchName?: string | null;
  }
): Promise<number> {
  const pageWidth = doc.internal.pageSize.getWidth();

  // Top Navy Banner
  doc.setFillColor(15, 35, 71);
  doc.rect(0, 0, pageWidth, 34, 'F');

  // Green Accent Stripe
  doc.setFillColor(22, 163, 74);
  doc.rect(0, 34, pageWidth, 2.2, 'F');

  // Official Logo
  const logo = await loadLogoAsPngDataUrl();
  let textStartX = 14;
  if (logo) {
    const logoH = 22;
    const logoW = logoH * logo.aspectRatio;
    doc.addImage(logo.dataUrl, 'PNG', 12, 6, logoW, logoH);
    textStartX = 16 + logoW;
  }

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(ACADEMY_BRAND.name.toUpperCase(), textStartX, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(
    `${ACADEMY_BRAND.tagline}  |  Katargam, Surat  |  ${ACADEMY_BRAND.phoneDisplay}`,
    textStartX,
    22
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(187, 247, 208);
  doc.text(reportTitle, textStartX, 29);

  // Student Details Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(12, 41, pageWidth - 24, 24, 2, 2, 'FD');

  doc.setTextColor(15, 35, 71);
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'bold');
  doc.text(`Student Name: ${studentDetails.name}`, 16, 49);
  doc.text(`Student ID: ${studentDetails.studentId || 'N/A'}`, pageWidth / 2 + 4, 49);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  doc.text(`Standard: ${studentDetails.standard}`, 16, 56);
  doc.text(`Academic Year: ${studentDetails.academicYear}`, pageWidth / 2 + 4, 56);
  doc.text(
    `Branch: ${studentDetails.branchName || 'Sahajanand Academy, Katargam, Surat'}`,
    16,
    62
  );

  return 72;
}

function applyAcademyFooter(doc: jsPDF) {
  const pageCount = doc.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.line(12, pageHeight - 16, pageWidth - 12, pageHeight - 16);

    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `${ACADEMY_BRAND.name} • Contact: ${ACADEMY_BRAND.phoneDisplay} • ${ACADEMY_BRAND.copyright}`,
      12,
      pageHeight - 10
    );
    doc.text(`Page ${i} of ${pageCount}`, pageWidth - 12, pageHeight - 10, {
      align: 'right',
    });
  }
}

// 1. STUDENT GOAL MARKSHEET PDF
export async function downloadGoalMarksheetPdf(params: {
  studentName: string;
  studentId?: string | null;
  standard: string;
  boardName: string;
  academicYear: string;
  branchName?: string | null;
  targetPercentage: number;
  totalTargetMarks: number;
  totalMaxMarks: number;
  items: TargetMarksheetItem[];
}) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const startY = await applyAcademyHeader(doc, 'BOARD EXAM 2027 – TARGET GOAL MARKSHEET', {
    name: params.studentName,
    studentId: params.studentId,
    standard: `${params.standard} (${params.boardName})`,
    academicYear: params.academicYear,
    branchName: params.branchName,
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 35, 71);
  doc.text(
    `Overall Target: ${params.targetPercentage}%  (${params.totalTargetMarks} / ${params.totalMaxMarks} Marks)`,
    12,
    startY
  );

  autoTable(doc, {
    startY: startY + 5,
    head: [['Subject', 'Max Marks', 'Theory Target', 'Internal / Practical', 'Total Target', 'Target %']],
    body: params.items.map((item) => [
      item.subject_name,
      String(item.max_marks),
      `${item.target_theory_marks} / ${item.theory_max_marks}`,
      item.internal_max_marks > 0 ? `${item.target_internal_marks} / ${item.internal_max_marks}` : 'N/A',
      String(item.target_total_marks),
      `${Math.round((item.target_total_marks / item.max_marks) * 100)}%`,
    ]),
    foot: [
      [
        'GRAND TOTAL',
        String(params.totalMaxMarks),
        '-',
        '-',
        String(params.totalTargetMarks),
        `${params.targetPercentage}%`,
      ],
    ],
    headStyles: { fillColor: [15, 35, 71], textColor: 255 },
    footStyles: { fillColor: [22, 163, 74], textColor: 255, fontStyle: 'bold' },
    styles: { fontSize: 9.5, cellPadding: 3 },
  });

  applyAcademyFooter(doc);
  doc.save(`Sahajanand_Goal_Marksheet_${params.studentName.replace(/\s+/g, '_')}.pdf`);
}

// 2. DAILY STUDY REPORT PDF
export async function downloadDailyStudyReportPdf(params: {
  studentName: string;
  studentId?: string | null;
  standard: string;
  academicYear: string;
  branchName?: string | null;
  dateLabel: string;
  goals: DailyGoal[];
}) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const startY = await applyAcademyHeader(doc, `DAILY STUDY GOALS REPORT – ${params.dateLabel}`, {
    name: params.studentName,
    studentId: params.studentId,
    standard: params.standard,
    academicYear: params.academicYear,
    branchName: params.branchName,
  });

  const completed = params.goals.filter((g) => g.is_completed).length;
  const pct = params.goals.length > 0 ? Math.round((completed / params.goals.length) * 100) : 0;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 35, 71);
  doc.text(`Completion Summary: ${completed} of ${params.goals.length} Tasks Completed (${pct}%)`, 12, startY);

  autoTable(doc, {
    startY: startY + 5,
    head: [['Category', 'Subject', 'Task Description', 'Duration', 'Priority', 'Status']],
    body: params.goals.map((g) => [
      g.goal_category.replace('_', ' ').toUpperCase(),
      g.subject?.name || 'General',
      g.task_description,
      `${g.study_duration_minutes} mins`,
      g.priority.toUpperCase(),
      g.is_completed ? 'Completed' : 'Pending',
    ]),
    headStyles: { fillColor: [15, 35, 71], textColor: 255 },
    styles: { fontSize: 8.5, cellPadding: 2.8 },
  });

  applyAcademyFooter(doc);
  doc.save(`Sahajanand_Daily_Study_Report_${params.dateLabel}.pdf`);
}

// 3. WEEKLY PERFORMANCE REPORT PDF
export async function downloadWeeklyPerformancePdf(params: {
  studentName: string;
  studentId?: string | null;
  standard: string;
  academicYear: string;
  branchName?: string | null;
  weeklyGoals: DailyGoal[];
  recentTests: TestResult[];
}) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const startY = await applyAcademyHeader(doc, 'WEEKLY STUDY & PERFORMANCE REPORT', {
    name: params.studentName,
    studentId: params.studentId,
    standard: params.standard,
    academicYear: params.academicYear,
    branchName: params.branchName,
  });

  const completed = params.weeklyGoals.filter((g) => g.is_completed).length;
  const totalMins = params.weeklyGoals
    .filter((g) => g.is_completed)
    .reduce((sum, g) => sum + g.study_duration_minutes, 0);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 35, 71);
  doc.text(
    `7-Day Study Summary: ${completed}/${params.weeklyGoals.length} Goals Completed • ${totalMins} Study Minutes Logged`,
    12,
    startY
  );

  autoTable(doc, {
    startY: startY + 5,
    head: [['Date', 'Subject', 'Task', 'Category', 'Duration', 'Status']],
    body: params.weeklyGoals.map((g) => [
      g.assigned_date,
      g.subject?.name || 'General',
      g.task_description,
      g.goal_category.replace('_', ' '),
      `${g.study_duration_minutes}m`,
      g.is_completed ? 'Done' : 'Pending',
    ]),
    headStyles: { fillColor: [15, 35, 71], textColor: 255 },
    styles: { fontSize: 8.2 },
  });

  const nextY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? startY + 40;

  if (params.recentTests.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.text('Recent Test Scores', 12, nextY + 10);
    autoTable(doc, {
      startY: nextY + 14,
      head: [['Test', 'Subject', 'Marks', 'Percentage', 'Remarks']],
      body: params.recentTests.map((t) => [
        t.test?.title || 'Test',
        t.subject?.name || '-',
        `${t.marks_obtained} / ${t.max_marks}`,
        `${Math.round((t.marks_obtained / t.max_marks) * 100)}%`,
        t.remarks || '-',
      ]),
      headStyles: { fillColor: [22, 163, 74], textColor: 255 },
      styles: { fontSize: 8.5 },
    });
  }

  applyAcademyFooter(doc);
  doc.save(`Sahajanand_Weekly_Report_${params.studentName.replace(/\s+/g, '_')}.pdf`);
}

// 4. SUBJECT-WISE TEST REPORT PDF
export async function downloadSubjectTestReportPdf(params: {
  studentName: string;
  studentId?: string | null;
  standard: string;
  academicYear: string;
  branchName?: string | null;
  testResults: TestResult[];
  targetItems: TargetMarksheetItem[];
}) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const startY = await applyAcademyHeader(doc, 'SUBJECT-WISE TEST PERFORMANCE REPORT', {
    name: params.studentName,
    studentId: params.studentId,
    standard: params.standard,
    academicYear: params.academicYear,
    branchName: params.branchName,
  });

  autoTable(doc, {
    startY,
    head: [['Date', 'Test Title', 'Type', 'Subject', 'Scored', 'Target %', 'Gap']],
    body: params.testResults.map((tr) => {
      const pct = Math.round((tr.marks_obtained / tr.max_marks) * 100);
      const target = params.targetItems.find((ti) => ti.subject_id === tr.subject_id);
      const targetPct = target
        ? Math.round((target.target_total_marks / target.max_marks) * 100)
        : null;
      return [
        tr.test?.test_date || tr.created_at.slice(0, 10),
        tr.test?.title || 'Assessment',
        tr.test?.test_type || '-',
        tr.subject?.name || '-',
        `${tr.marks_obtained} / ${tr.max_marks} (${pct}%)`,
        targetPct !== null ? `${targetPct}%` : 'Not Set',
        targetPct !== null ? `${pct - targetPct >= 0 ? '+' : ''}${pct - targetPct}%` : '-',
      ];
    }),
    headStyles: { fillColor: [15, 35, 71], textColor: 255 },
    styles: { fontSize: 8.5, cellPadding: 2.8 },
  });

  applyAcademyFooter(doc);
  doc.save(`Sahajanand_Subject_Test_Report_${params.studentName.replace(/\s+/g, '_')}.pdf`);
}

// 5. PARENT PROGRESS REPORT PDF
export async function downloadParentProgressReportPdf(params: {
  studentName: string;
  studentId?: string | null;
  standard: string;
  academicYear: string;
  branchName?: string | null;
  targetPercentage: number;
  currentAveragePercent: number | null;
  dailyGoalCompletionRate: number;
  syllabusCompletionRate: number;
  subjectSummary: Array<{
    subjectName: string;
    targetMarks: string;
    latestMarks: string;
    status: string;
  }>;
  weakSubjects: string[];
  remarks: TeacherRemark[];
  suggestions: string[];
}) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const startY = await applyAcademyHeader(doc, 'OFFICIAL PARENT PROGRESS REPORT', {
    name: params.studentName,
    studentId: params.studentId,
    standard: params.standard,
    academicYear: params.academicYear,
    branchName: params.branchName,
  });

  autoTable(doc, {
    startY,
    head: [['Key Academic Metric', 'Current Status']],
    body: [
      ['Board Exam Target Percentage', `${params.targetPercentage}%`],
      [
        'Current Test Average',
        params.currentAveragePercent !== null ? `${params.currentAveragePercent}%` : 'No Tests Recorded Yet',
      ],
      ['Daily Goal Completion Rate', `${params.dailyGoalCompletionRate}%`],
      ['Overall Syllabus Completion', `${params.syllabusCompletionRate}%`],
      [
        'Focus / Weak Subjects',
        params.weakSubjects.length > 0 ? params.weakSubjects.join(', ') : 'All subjects on track',
      ],
    ],
    headStyles: { fillColor: [15, 35, 71], textColor: 255 },
    styles: { fontSize: 9.2 },
  });

  let nextY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? startY + 45;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 35, 71);
  doc.text('Subject-Wise Target vs Current Performance', 12, nextY + 9);

  autoTable(doc, {
    startY: nextY + 13,
    head: [['Subject', 'Target Marks', 'Latest Test Score', 'Standing']],
    body: params.subjectSummary.map((s) => [s.subjectName, s.targetMarks, s.latestMarks, s.status]),
    headStyles: { fillColor: [22, 163, 74], textColor: 255 },
    styles: { fontSize: 9 },
  });

  nextY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? nextY + 50;

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 35, 71);
  doc.text('Teacher Remarks & Improvement Suggestions', 12, nextY + 9);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);

  let yCursor = nextY + 15;
  const remarkLines =
    params.remarks.length > 0
      ? params.remarks.slice(0, 3).map((r) => `• ${r.remark_text}${r.improvement_suggestion ? ` (Tip: ${r.improvement_suggestion})` : ''}`)
      : ['• Regular study discipline is encouraged. Teacher remarks will appear here once added.'];

  const allNotes = [...remarkLines, ...params.suggestions.slice(0, 3).map((s) => `→ ${s}`)];
  for (const line of allNotes) {
    const wrapped = doc.splitTextToSize(line, 184);
    doc.text(wrapped, 12, yCursor);
    yCursor += wrapped.length * 5;
  }

  applyAcademyFooter(doc);
  doc.save(`Sahajanand_Parent_Progress_Report_${params.studentName.replace(/\s+/g, '_')}.pdf`);
}
