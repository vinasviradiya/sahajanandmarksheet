import React, { useEffect, useMemo, useState } from 'react';
import { CalendarClock, Flame, CheckCircle2, AlertTriangle } from 'lucide-react';
import { computeExamCountdown } from '../../lib/countdown';
import type { ExamSettings } from '../../types/database';

interface CountdownWidgetProps {
  examSettings: ExamSettings | null;
  syllabusCompletionPercent: number;
  compact?: boolean;
}

export const CountdownWidget: React.FC<CountdownWidgetProps> = ({
  examSettings,
  syllabusCompletionPercent,
  compact = false,
}) => {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const state = useMemo(
    () => computeExamCountdown(examSettings?.exam_datetime, examSettings?.prep_start_datetime),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [examSettings, tick]
  );

  return (
    <div className="card-surface overflow-hidden">
      <div className="bg-gradient-to-r from-academy-navy via-navy-800 to-navy-600 p-5 sm:p-6 text-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
              <CalendarClock className="h-4 w-4" />
              {examSettings?.motivational_heading || 'Your Board Exam Countdown 2027'}
            </p>
            <h2 className="mt-1 text-xl font-extrabold sm:text-2xl">
              {examSettings?.exam_name || 'GSEB SSC Board Examination 2027'}
            </h2>
          </div>
          <div className="rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-emerald-200">
            Timezone: Asia/Kolkata (IST)
          </div>
        </div>

        <p className="mt-2 text-sm font-medium text-emerald-200 italic">
          “{examSettings?.motivational_subtext || 'Every Day Matters. Every Mark Counts.'}”
        </p>

        {!state.isConfigured ? (
          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-300/40 bg-amber-500/15 p-4 text-sm text-amber-100">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
            <div>
              <p className="font-bold">Official Examination Date Not Configured Yet</p>
              <p className="mt-0.5 text-xs text-amber-200">
                The Admin must set the official GSEB Board Examination 2027 date in Admin → Exam
                Settings. Current IST: {state.istCurrentTime}
              </p>
            </div>
          </div>
        ) : state.isCompleted ? (
          <div className="mt-5 flex items-center gap-3 rounded-2xl bg-academy-green/25 p-4 text-emerald-100">
            <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-300" />
            <div>
              <p className="font-bold text-base">Examination Date Reached / Completed</p>
              <p className="text-xs text-emerald-200">{state.motivationMessage}</p>
            </div>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Remaining Days', value: state.days },
              { label: 'Remaining Hours', value: state.hours },
              { label: 'Remaining Minutes', value: state.minutes },
              { label: 'Remaining Seconds', value: state.seconds },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-white/15 bg-white/10 p-3.5 text-center backdrop-blur"
              >
                <p className="text-3xl font-extrabold tabular-nums text-white sm:text-4xl">
                  {String(item.value).padStart(2, '0')}
                </p>
                <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {!compact && (
        <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6 bg-white">
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-600">
              <span>Exam Preparation Timeline Progress</span>
              <span className="text-academy-navy">{state.prepProgressPercent}%</span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-academy-navy transition-all duration-500"
                style={{ width: `${state.prepProgressPercent}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-slate-500">Target Exam Date: {state.istFormattedDate}</p>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-600">
              <span>Overall Syllabus Completion</span>
              <span className="text-academy-green">{syllabusCompletionPercent}%</span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-academy-green transition-all duration-500"
                style={{ width: `${syllabusCompletionPercent}%` }}
              />
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-academy-emerald">
              <Flame className="h-3.5 w-3.5" />
              {state.motivationMessage}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
