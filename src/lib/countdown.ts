export interface CountdownState {
  isConfigured: boolean;
  isCompleted: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalRemainingMs: number;
  prepProgressPercent: number;
  istFormattedDate: string;
  istCurrentTime: string;
  motivationMessage: string;
}

/**
 * Formats a Date into Asia/Kolkata readable string.
 */
export function formatISTDateTime(isoOrDate: string | Date): string {
  const date = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(date.getTime())) return 'Not Configured';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'full',
    timeStyle: 'short',
  }).format(date);
}

/**
 * Computes real-time board exam countdown relative to Asia/Kolkata.
 * Never hardcodes an exam date; requires Admin-configured exam_datetime.
 */
export function computeExamCountdown(
  examDatetimeIso: string | null | undefined,
  prepStartIso?: string | null
): CountdownState {
  const now = new Date();
  const istCurrentTime = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'medium',
  }).format(now);

  if (!examDatetimeIso) {
    return {
      isConfigured: false,
      isCompleted: false,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalRemainingMs: 0,
      prepProgressPercent: 0,
      istFormattedDate: 'Awaiting Official Exam Date from Admin',
      istCurrentTime,
      motivationMessage:
        'Stay consistent with daily targets while the official board exam timetable is finalized.',
    };
  }

  const examDate = new Date(examDatetimeIso);
  if (Number.isNaN(examDate.getTime())) {
    return {
      isConfigured: false,
      isCompleted: false,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalRemainingMs: 0,
      prepProgressPercent: 0,
      istFormattedDate: 'Invalid Exam Date Configuration',
      istCurrentTime,
      motivationMessage: 'Admin must set a valid examination date.',
    };
  }

  const diffMs = examDate.getTime() - now.getTime();
  const istFormattedDate = formatISTDateTime(examDate);

  if (diffMs <= 0) {
    return {
      isConfigured: true,
      isCompleted: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalRemainingMs: 0,
      prepProgressPercent: 100,
      istFormattedDate,
      istCurrentTime,
      motivationMessage: 'Board Examination Completed! Wishing you outstanding results.',
    };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  let prepProgressPercent = 0;
  if (prepStartIso) {
    const startMs = new Date(prepStartIso).getTime();
    const totalWindow = examDate.getTime() - startMs;
    if (totalWindow > 0) {
      const elapsed = now.getTime() - startMs;
      prepProgressPercent = Math.max(0, Math.min(100, Math.round((elapsed / totalWindow) * 100)));
    }
  }

  let motivationMessage = 'Every Day Matters. Every Mark Counts.';
  if (days <= 15) {
    motivationMessage = 'Final Sprint! Focus on full-length revision papers and key formulas.';
  } else if (days <= 45) {
    motivationMessage = 'Peak Preparation Phase — strengthen weak subjects and revise daily.';
  } else if (days <= 90) {
    motivationMessage = 'Steady momentum wins board exams. Complete pending chapters on schedule!';
  } else {
    motivationMessage = 'Strong foundations today build top board merit tomorrow.';
  }

  return {
    isConfigured: true,
    isCompleted: false,
    days,
    hours,
    minutes,
    seconds,
    totalRemainingMs: diffMs,
    prepProgressPercent,
    istFormattedDate,
    istCurrentTime,
    motivationMessage,
  };
}
