import type {
  Chapter,
  DailyGoal,
  GoalPriority,
  StudentChapterProgress,
  Subject,
  TargetMarksheetItem,
  TestResult,
} from '../types/database';

export interface SmartPlannerInput {
  targetPercentage: number;
  targetItems: TargetMarksheetItem[];
  subjects: Subject[];
  chapters: Chapter[];
  chapterProgress: StudentChapterProgress[];
  testResults: TestResult[];
  existingGoalsToday: DailyGoal[];
  previousCompletionRate: number; // 0-100
  remainingExamDays: number | null;
  dailyStudyMinutes: number;
}

export interface SmartGoalSuggestion {
  key: string;
  subject_id: string;
  subject_name: string;
  chapter_id: string | null;
  chapter_title: string | null;
  task_description: string;
  study_duration_minutes: number;
  priority: GoalPriority;
  suggestion_reason: string;
  engine_source: 'rule_based' | 'gemini_api';
}

export interface WeakSubjectInsight {
  subject_id: string;
  subject_name: string;
  targetPercent: number;
  latestPercent: number | null;
  gapPercent: number;
  pendingChapters: number;
  revisionChapters: number;
  severity: 'critical' | 'moderate' | 'on_track';
}

export interface RecommendationProvider {
  readonly id: 'rule_based' | 'gemini_api';
  readonly label: string;
  readonly isLiveAI: boolean;
  generate(input: SmartPlannerInput): Promise<SmartGoalSuggestion[]>;
}

/**
 * Identifies weak subjects by comparing target marksheet vs latest test performance & syllabus backlog.
 */
export function analyzeSubjectGaps(input: SmartPlannerInput): WeakSubjectInsight[] {
  const { subjects, targetItems, testResults, chapters, chapterProgress, targetPercentage } = input;

  return subjects
    .filter((s) => s.is_active)
    .map((subject) => {
      const targetItem = targetItems.find((t) => t.subject_id === subject.id);
      const targetPercent = targetItem
        ? Math.round((targetItem.target_total_marks / targetItem.max_marks) * 100)
        : targetPercentage;

      const subjectTests = testResults
        .filter((tr) => tr.subject_id === subject.id)
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      const latestTest = subjectTests[0];
      const latestPercent = latestTest
        ? Math.round((latestTest.marks_obtained / latestTest.max_marks) * 100)
        : null;

      const gapPercent = latestPercent !== null ? Math.max(0, targetPercent - latestPercent) : 0;

      const subjChapters = chapters.filter((c) => c.subject_id === subject.id && c.is_published);
      const progMap = new Map(chapterProgress.map((p) => [p.chapter_id, p]));

      const pendingChapters = subjChapters.filter((c) => {
        const st = progMap.get(c.id)?.status ?? 'not_started';
        return st === 'not_started' || st === 'in_progress';
      }).length;

      const revisionChapters = subjChapters.filter(
        (c) => progMap.get(c.id)?.status === 'revision_required'
      ).length;

      let severity: 'critical' | 'moderate' | 'on_track' = 'on_track';
      if (gapPercent >= 20 || (latestPercent !== null && latestPercent < 45)) {
        severity = 'critical';
      } else if (gapPercent >= 8 || revisionChapters > 0) {
        severity = 'moderate';
      }

      return {
        subject_id: subject.id,
        subject_name: subject.name,
        targetPercent,
        latestPercent,
        gapPercent,
        pendingChapters,
        revisionChapters,
        severity,
      };
    })
    .sort((a, b) => b.gapPercent - a.gapPercent || b.revisionChapters - a.revisionChapters);
}

/**
 * Deterministic, transparent Rule-Based Smart Study Recommendation Engine.
 * Avoids duplicating teacher-assigned or already queued tasks for today.
 */
export class RuleBasedRecommendationEngine implements RecommendationProvider {
  readonly id = 'rule_based' as const;
  readonly label = 'Rule-Based Smart Engine (Active)';
  readonly isLiveAI = false;

  async generate(input: SmartPlannerInput): Promise<SmartGoalSuggestion[]> {
    const insights = analyzeSubjectGaps(input);
    const {
      chapters,
      chapterProgress,
      existingGoalsToday,
      dailyStudyMinutes,
      remainingExamDays,
      previousCompletionRate,
    } = input;

    const progMap = new Map(chapterProgress.map((p) => [p.chapter_id, p]));
    const existingDescriptions = new Set(
      existingGoalsToday.map((g) => g.task_description.trim().toLowerCase())
    );
    const existingSubjectIdsToday = new Set(
      existingGoalsToday
        .filter((g) => g.goal_category === 'teacher_assigned' && !g.is_completed)
        .map((g) => `${g.subject_id || ''}:${g.chapter_id || ''}`)
    );

    // Adjust target study budget based on previous completion rate & exam urgency
    const urgencyMultiplier =
      remainingExamDays !== null && remainingExamDays <= 30 ? 1.15 : 1.0;
    const pacingMultiplier = previousCompletionRate < 50 ? 0.8 : 1.0;
    const effectiveBudget = Math.max(
      45,
      Math.round(dailyStudyMinutes * urgencyMultiplier * pacingMultiplier)
    );

    const alreadyScheduledMinutes = existingGoalsToday.reduce(
      (sum, g) => sum + (g.study_duration_minutes || 0),
      0
    );
    let remainingMinutes = Math.max(60, effectiveBudget - alreadyScheduledMinutes);

    const suggestions: SmartGoalSuggestion[] = [];

    const addSuggestionIfUnique = (candidate: SmartGoalSuggestion) => {
      if (remainingMinutes < 15) return;
      const normalized = candidate.task_description.trim().toLowerCase();
      if (existingDescriptions.has(normalized)) return;
      const pairKey = `${candidate.subject_id}:${candidate.chapter_id || ''}`;
      if (candidate.chapter_id && existingSubjectIdsToday.has(pairKey)) return;
      if (suggestions.some((s) => s.task_description.toLowerCase() === normalized)) return;

      suggestions.push(candidate);
      existingDescriptions.add(normalized);
      remainingMinutes -= candidate.study_duration_minutes;
    };

    for (const insight of insights) {
      if (suggestions.length >= 6 || remainingMinutes < 15) break;

      const subjChapters = chapters.filter(
        (c) => c.subject_id === insight.subject_id && c.is_published
      );
      const revisionChap = subjChapters.find(
        (c) => progMap.get(c.id)?.status === 'revision_required'
      );
      const inProgressChap = subjChapters.find(
        (c) => progMap.get(c.id)?.status === 'in_progress'
      );
      const notStartedChap = subjChapters.find(
        (c) => (progMap.get(c.id)?.status ?? 'not_started') === 'not_started'
      );
      const focusChap = revisionChap || inProgressChap || notStartedChap || subjChapters[0] || null;

      // Rule 1: Weak subject gap > 10% -> targeted revision + practice questions + chapter test
      if (insight.gapPercent >= 10 && insight.latestPercent !== null) {
        const chapLabel = focusChap ? focusChap.title : 'Core Concepts';
        addSuggestionIfUnique({
          key: `weak-rev-${insight.subject_id}`,
          subject_id: insight.subject_id,
          subject_name: insight.subject_name,
          chapter_id: focusChap?.id ?? null,
          chapter_title: focusChap?.title ?? null,
          task_description: `Revise ${chapLabel} & key formulas`,
          study_duration_minutes: 30,
          priority: 'high',
          suggestion_reason: `Latest ${insight.subject_name} score is ${insight.latestPercent}% vs ${insight.targetPercent}% target (${insight.gapPercent}% gap).`,
          engine_source: 'rule_based',
        });

        addSuggestionIfUnique({
          key: `weak-prac-${insight.subject_id}`,
          subject_id: insight.subject_id,
          subject_name: insight.subject_name,
          chapter_id: focusChap?.id ?? null,
          chapter_title: focusChap?.title ?? null,
          task_description: `Solve 20 ${insight.subject_name} practice questions (${chapLabel})`,
          study_duration_minutes: 45,
          priority: 'high',
          suggestion_reason: `Active question practice recommended to bridge ${insight.gapPercent}% mark gap.`,
          engine_source: 'rule_based',
        });

        if (insight.gapPercent >= 20) {
          addSuggestionIfUnique({
            key: `weak-test-${insight.subject_id}`,
            subject_id: insight.subject_id,
            subject_name: insight.subject_name,
            chapter_id: focusChap?.id ?? null,
            chapter_title: focusChap?.title ?? null,
            task_description: `Complete One ${insight.subject_name} Chapter Self-Test`,
            study_duration_minutes: 30,
            priority: 'high',
            suggestion_reason: `High-priority diagnostic check needed for ${insight.subject_name}.`,
            engine_source: 'rule_based',
          });
        }
        continue;
      }

      // Rule 2: Chapters marked Revision Required
      if (revisionChap) {
        addSuggestionIfUnique({
          key: `rev-${revisionChap.id}`,
          subject_id: insight.subject_id,
          subject_name: insight.subject_name,
          chapter_id: revisionChap.id,
          chapter_title: revisionChap.title,
          task_description: `Revision: ${revisionChap.title} (${insight.subject_name})`,
          study_duration_minutes: 40,
          priority: 'high',
          suggestion_reason: 'Chapter is marked as Revision Required in Syllabus Tracker.',
          engine_source: 'rule_based',
        });
        continue;
      }

      // Rule 3: In-progress or pending chapters
      if (inProgressChap || notStartedChap) {
        const targetChap = inProgressChap || notStartedChap!;
        addSuggestionIfUnique({
          key: `chap-${targetChap.id}`,
          subject_id: insight.subject_id,
          subject_name: insight.subject_name,
          chapter_id: targetChap.id,
          chapter_title: targetChap.title,
          task_description: `${inProgressChap ? 'Complete' : 'Start'} Chapter ${targetChap.chapter_number}: ${targetChap.title}`,
          study_duration_minutes: previousCompletionRate < 50 ? 30 : 45,
          priority: remainingExamDays !== null && remainingExamDays <= 45 ? 'high' : 'medium',
          suggestion_reason: `${insight.pendingChapters} pending chapter(s) remaining in ${insight.subject_name}.`,
          engine_source: 'rule_based',
        });
      }
    }

    // Rule 4: Exam Countdown Mock/Revision boost if close to exam
    if (remainingExamDays !== null && remainingExamDays <= 30 && insights.length > 0 && remainingMinutes >= 30) {
      const topInsight = insights[0];
      addSuggestionIfUnique({
        key: `mock-sprint-${topInsight.subject_id}`,
        subject_id: topInsight.subject_id,
        subject_name: topInsight.subject_name,
        chapter_id: null,
        chapter_title: null,
        task_description: `Timed Board Paper Section Practice – ${topInsight.subject_name}`,
        study_duration_minutes: 45,
        priority: 'high',
        suggestion_reason: `Only ${remainingExamDays} days remaining until board examination.`,
        engine_source: 'rule_based',
      });
    }

    return suggestions;
  }
}

/**
 * Architectural adapter for future Gemini API integration via a secure Supabase Edge Function.
 * Never simulates AI: throws/falls back transparently if no live endpoint is configured.
 */
export class GeminiRecommendationAdapter implements RecommendationProvider {
  readonly id = 'gemini_api' as const;
  readonly label = 'Gemini AI Adapter (Not Connected – Connect Edge Function)';
  readonly isLiveAI = Boolean(import.meta.env.VITE_GEMINI_EDGE_FUNCTION_URL);

  private fallback = new RuleBasedRecommendationEngine();

  async generate(input: SmartPlannerInput): Promise<SmartGoalSuggestion[]> {
    const endpoint = import.meta.env.VITE_GEMINI_EDGE_FUNCTION_URL as string | undefined;
    if (!endpoint) {
      return this.fallback.generate(input);
    }

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      return this.fallback.generate(input);
    }
    return (await res.json()) as SmartGoalSuggestion[];
  }
}

export const activeRecommendationEngine: RecommendationProvider =
  new RuleBasedRecommendationEngine();
