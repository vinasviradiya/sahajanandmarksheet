import type { Subject, TargetMarksheetItem } from '../types/database';

/**
 * Distributes a desired percentage or custom total marks across Admin-configured subjects.
 * Respects each subject's max_marks, theory_max_marks, and internal_max_marks.
 */
export function distributeTargetMarks(
  subjects: Subject[],
  targetPercentage: number,
  customTotalMarks?: number
): {
  items: TargetMarksheetItem[];
  totalMaxMarks: number;
  totalTargetMarks: number;
  computedPercentage: number;
} {
  const activeSubjects = subjects.filter((s) => s.is_active);
  const totalMaxMarks = activeSubjects.reduce((sum, s) => sum + s.max_marks, 0);

  if (activeSubjects.length === 0 || totalMaxMarks <= 0) {
    return {
      items: [],
      totalMaxMarks: 0,
      totalTargetMarks: 0,
      computedPercentage: 0,
    };
  }

  const desiredTotal =
    typeof customTotalMarks === 'number' && !Number.isNaN(customTotalMarks)
      ? Math.max(0, Math.min(totalMaxMarks, Math.round(customTotalMarks)))
      : Math.max(0, Math.min(totalMaxMarks, Math.round((totalMaxMarks * targetPercentage) / 100)));

  const effectiveRatio = desiredTotal / totalMaxMarks;

  // Initial proportional allocation
  const rawItems: TargetMarksheetItem[] = activeSubjects.map((subj) => {
    const rawTotal = Math.min(subj.max_marks, Math.round(subj.max_marks * effectiveRatio));
    const { theory, internal } = splitTheoryAndInternal(subj, rawTotal);
    return {
      subject_id: subj.id,
      subject_name: subj.name,
      max_marks: subj.max_marks,
      theory_max_marks: subj.theory_max_marks,
      internal_max_marks: subj.internal_max_marks,
      target_theory_marks: theory,
      target_internal_marks: internal,
      target_total_marks: theory + internal,
    };
  });

  // Adjust rounding difference across subjects cleanly
  let currentSum = rawItems.reduce((sum, item) => sum + item.target_total_marks, 0);
  let diff = desiredTotal - currentSum;
  let guard = 0;

  while (diff !== 0 && guard < 1000) {
    guard++;
    let changed = false;
    for (let i = 0; i < rawItems.length && diff !== 0; i++) {
      const item = rawItems[i];
      const subj = activeSubjects[i];
      if (diff > 0 && item.target_total_marks < item.max_marks) {
        const nextTotal = item.target_total_marks + 1;
        const split = splitTheoryAndInternal(subj, nextTotal);
        item.target_theory_marks = split.theory;
        item.target_internal_marks = split.internal;
        item.target_total_marks = split.theory + split.internal;
        diff--;
        changed = true;
      } else if (diff < 0 && item.target_total_marks > 0) {
        const nextTotal = item.target_total_marks - 1;
        const split = splitTheoryAndInternal(subj, nextTotal);
        item.target_theory_marks = split.theory;
        item.target_internal_marks = split.internal;
        item.target_total_marks = split.theory + split.internal;
        diff++;
        changed = true;
      }
    }
    if (!changed) break;
  }

  const finalTarget = rawItems.reduce((sum, i) => sum + i.target_total_marks, 0);
  const computedPercentage = Number(((finalTarget / totalMaxMarks) * 100).toFixed(2));

  return {
    items: rawItems,
    totalMaxMarks,
    totalTargetMarks: finalTarget,
    computedPercentage,
  };
}

export function splitTheoryAndInternal(
  subject: Pick<Subject, 'max_marks' | 'theory_max_marks' | 'internal_max_marks'>,
  totalTarget: number
): { theory: number; internal: number } {
  const clamped = Math.max(0, Math.min(subject.max_marks, Math.round(totalTarget)));
  const hasInternal = subject.internal_max_marks > 0;
  if (!hasInternal) {
    return { theory: clamped, internal: 0 };
  }

  const ratio = clamped / subject.max_marks;
  let internal = Math.min(
    subject.internal_max_marks,
    Math.round(subject.internal_max_marks * ratio)
  );
  let theory = Math.min(subject.theory_max_marks, clamped - internal);

  if (theory + internal < clamped) {
    const needed = clamped - (theory + internal);
    const addInternal = Math.min(needed, subject.internal_max_marks - internal);
    internal += addInternal;
    theory += Math.min(needed - addInternal, subject.theory_max_marks - theory);
  }

  return { theory, internal };
}

export function validateMarksheetItem(
  item: TargetMarksheetItem,
  newTheory: number,
  newInternal: number
): TargetMarksheetItem {
  const safeTheory = Math.max(0, Math.min(item.theory_max_marks || item.max_marks, Math.round(newTheory)));
  const safeInternal = Math.max(0, Math.min(item.internal_max_marks, Math.round(newInternal)));
  const total = Math.min(item.max_marks, safeTheory + safeInternal);
  return {
    ...item,
    target_theory_marks: safeTheory,
    target_internal_marks: safeInternal,
    target_total_marks: total,
  };
}
