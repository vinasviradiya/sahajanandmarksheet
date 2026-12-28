import { supabase } from './supabase';
import { ACADEMY_BRAND, DEFAULT_EXAM_SETTINGS, OFFICIAL_BRANCHES } from './constants';
import type {
  Achievement,
  AppNotification,
  Board,
  Branch,
  Chapter,
  ChapterStatus,
  DailyGoal,
  ExamSettings,
  Profile,
  Role,
  SchoolClass,
  StudentAchievement,
  StudentChapterProgress,
  Subject,
  TargetMarksheet,
  TargetMarksheetItem,
  TeacherRemark,
  TestRecord,
  TestResult,
  WebsiteBrandingSettings,
} from '../types/database';

function ensureDb() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Please check your .env settings.');
  }
  return supabase;
}

export async function fetchPublicReferenceData() {
  if (!supabase) {
    return {
      branches: OFFICIAL_BRANCHES,
      boards: [] as Board[],
      classes: [] as SchoolClass[],
      examSettings: DEFAULT_EXAM_SETTINGS,
      branding: {
        academy_name: ACADEMY_BRAND.name,
        tagline: ACADEMY_BRAND.tagline,
        phone: ACADEMY_BRAND.phoneDisplay,
        whatsapp: ACADEMY_BRAND.whatsappHref,
        academic_year: ACADEMY_BRAND.defaultAcademicYear,
        hero_badge: 'GSEB Standard 10 • Board Exam 2027',
        announcement:
          'Smart Board Exam Goal Planner 2027 – Set your target marksheet and daily goals.',
      } as WebsiteBrandingSettings,
    };
  }

  const [branchesRes, boardsRes, classesRes, examRes, settingsRes] = await Promise.all([
    supabase.from('branches').select('*').eq('is_active', true).order('branch_number'),
    supabase.from('boards').select('*').eq('is_active', true).order('display_order'),
    supabase.from('classes').select('*').eq('is_active', true).order('display_order'),
    supabase
      .from('exam_settings')
      .select('*')
      .eq('is_active', true)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('website_settings')
      .select('setting_value')
      .eq('setting_key', 'academy_branding')
      .maybeSingle(),
  ]);

  const branches =
    branchesRes.data && branchesRes.data.length > 0
      ? (branchesRes.data as Branch[])
      : OFFICIAL_BRANCHES;

  return {
    branches,
    boards: (boardsRes.data ?? []) as Board[],
    classes: (classesRes.data ?? []) as SchoolClass[],
    examSettings: (examRes.data as ExamSettings | null) ?? DEFAULT_EXAM_SETTINGS,
    branding: ((settingsRes.data?.setting_value as WebsiteBrandingSettings | undefined) ?? {
      academy_name: ACADEMY_BRAND.name,
      tagline: ACADEMY_BRAND.tagline,
      phone: ACADEMY_BRAND.phoneDisplay,
      whatsapp: ACADEMY_BRAND.whatsappHref,
      academic_year: ACADEMY_BRAND.defaultAcademicYear,
      hero_badge: 'GSEB Standard 10 • Board Exam 2027',
      announcement:
        'Smart Board Exam Goal Planner 2027 – Set your target marksheet and daily goals.',
    }),
  };
}

export async function fetchSubjectsAndChapters(classId?: string | null, boardId?: string | null) {
  const db = ensureDb();
  let subjQuery = db
    .from('subjects')
    .select('*')
    .eq('is_active', true)
    .order('display_order');

  if (classId) subjQuery = subjQuery.eq('class_id', classId);
  if (boardId) subjQuery = subjQuery.eq('board_id', boardId);

  const { data: subjects, error: subjErr } = await subjQuery;
  if (subjErr) throw subjErr;

  const subjectIds = (subjects ?? []).map((s) => s.id);
  let chapters: Chapter[] = [];
  if (subjectIds.length > 0) {
    const { data: chapData, error: chapErr } = await db
      .from('chapters')
      .select('*')
      .in('subject_id', subjectIds)
      .eq('is_published', true)
      .order('chapter_number');
    if (chapErr) throw chapErr;
    chapters = (chapData ?? []) as Chapter[];
  }

  return {
    subjects: (subjects ?? []) as Subject[],
    chapters,
  };
}

export async function fetchAllSubjectsAndChaptersAdmin() {
  const db = ensureDb();
  const [subjRes, chapRes] = await Promise.all([
    db.from('subjects').select('*').order('display_order'),
    db.from('chapters').select('*').order('chapter_number'),
  ]);
  if (subjRes.error) throw subjRes.error;
  if (chapRes.error) throw chapRes.error;
  return {
    subjects: (subjRes.data ?? []) as Subject[],
    chapters: (chapRes.data ?? []) as Chapter[],
  };
}

// TARGET MARKSHEET
export async function fetchStudentActiveMarksheet(studentId: string) {
  const db = ensureDb();
  const { data: marksheet, error } = await db
    .from('target_marksheets')
    .select('*, items:target_marksheet_items(*)')
    .eq('student_id', studentId)
    .eq('is_active', true)
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return marksheet as TargetMarksheet | null;
}

export async function saveTargetMarksheet(params: {
  studentId: string;
  studentName: string;
  boardId: string | null;
  classId: string | null;
  academicYear: string;
  targetPreset: string;
  targetPercentage: number;
  totalMaxMarks: number;
  totalTargetMarks: number;
  items: TargetMarksheetItem[];
}) {
  const db = ensureDb();

  // Deactivate previous active marksheets for this student & year
  await db
    .from('target_marksheets')
    .update({ is_active: false })
    .eq('student_id', params.studentId)
    .eq('academic_year', params.academicYear);

  const { data: created, error } = await db
    .from('target_marksheets')
    .insert({
      student_id: params.studentId,
      student_name: params.studentName,
      board_id: params.boardId,
      class_id: params.classId,
      academic_year: params.academicYear,
      target_preset: params.targetPreset,
      target_percentage: params.targetPercentage,
      total_max_marks: params.totalMaxMarks,
      total_target_marks: params.totalTargetMarks,
      is_active: true,
    })
    .select('*')
    .single();

  if (error) throw error;

  if (params.items.length > 0) {
    const itemRows = params.items.map((item) => ({
      marksheet_id: created.id,
      subject_id: item.subject_id,
      subject_name: item.subject_name,
      max_marks: item.max_marks,
      theory_max_marks: item.theory_max_marks,
      internal_max_marks: item.internal_max_marks,
      target_theory_marks: item.target_theory_marks,
      target_internal_marks: item.target_internal_marks,
      target_total_marks: item.target_total_marks,
    }));
    const { error: itemsErr } = await db.from('target_marksheet_items').insert(itemRows);
    if (itemsErr) throw itemsErr;
  }

  return fetchStudentActiveMarksheet(params.studentId);
}

// DAILY GOALS
export async function fetchStudentDailyGoals(studentId: string) {
  const db = ensureDb();
  const { data, error } = await db
    .from('daily_goals')
    .select('*, subject:subjects(*), chapter:chapters(*)')
    .eq('student_id', studentId)
    .order('assigned_date', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as DailyGoal[];
}

export async function createDailyGoal(payload: {
  student_id: string;
  subject_id?: string | null;
  chapter_id?: string | null;
  task_description: string;
  study_duration_minutes: number;
  priority: 'low' | 'medium' | 'high';
  deadline?: string | null;
  assigned_date: string;
  goal_category: 'teacher_assigned' | 'smart_suggested' | 'student_personal';
  approval_status?: 'pending' | 'approved' | 'modified' | 'rejected';
  suggestion_reason?: string | null;
  created_by: string;
}) {
  const db = ensureDb();
  const { data, error } = await db
    .from('daily_goals')
    .insert({
      ...payload,
      approval_status: payload.approval_status ?? 'approved',
    })
    .select('*, subject:subjects(*), chapter:chapters(*)')
    .single();

  if (error) throw error;
  return data as DailyGoal;
}

export async function updateDailyGoal(
  goalId: string,
  updates: Partial<{
    subject_id: string | null;
    chapter_id: string | null;
    task_description: string;
    study_duration_minutes: number;
    priority: 'low' | 'medium' | 'high';
    deadline: string | null;
    assigned_date: string;
    is_completed: boolean;
    completed_at: string | null;
    approval_status: 'pending' | 'approved' | 'modified' | 'rejected';
    approved_by: string | null;
  }>
) {
  const db = ensureDb();
  const { data, error } = await db
    .from('daily_goals')
    .update(updates)
    .eq('id', goalId)
    .select('*, subject:subjects(*), chapter:chapters(*)')
    .single();
  if (error) throw error;
  return data as DailyGoal;
}

export async function deleteDailyGoal(goalId: string) {
  const db = ensureDb();
  const { error } = await db.from('daily_goals').delete().eq('id', goalId);
  if (error) throw error;
}

// SYLLABUS PROGRESS
export async function fetchStudentSyllabusProgress(studentId: string) {
  const db = ensureDb();
  const { data, error } = await db
    .from('student_chapter_progress')
    .select('*')
    .eq('student_id', studentId);
  if (error) throw error;
  return (data ?? []) as StudentChapterProgress[];
}

export async function upsertChapterProgress(params: {
  student_id: string;
  subject_id: string;
  chapter_id: string;
  status: ChapterStatus;
  revision_count?: number;
  notes?: string | null;
}) {
  const db = ensureDb();
  const { data, error } = await db
    .from('student_chapter_progress')
    .upsert(
      {
        student_id: params.student_id,
        subject_id: params.subject_id,
        chapter_id: params.chapter_id,
        status: params.status,
        revision_count: params.revision_count ?? 0,
        last_revised_at: params.revision_count && params.revision_count > 0 ? new Date().toISOString() : null,
        notes: params.notes ?? null,
      },
      { onConflict: 'student_id,chapter_id' }
    )
    .select('*')
    .single();

  if (error) throw error;
  return data as StudentChapterProgress;
}

// TESTS & RESULTS
export async function fetchStudentTestResults(studentId: string) {
  const db = ensureDb();
  const { data, error } = await db
    .from('test_results')
    .select('*, test:tests(*), subject:subjects(*)')
    .eq('student_id', studentId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []) as TestResult[];
}

export async function fetchTeacherRemarks(studentId: string) {
  const db = ensureDb();
  const { data, error } = await db
    .from('teacher_remarks')
    .select('*')
    .eq('student_id', studentId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as TeacherRemark[];
}

// ACHIEVEMENTS & NOTIFICATIONS
export async function fetchStudentAchievementsData(studentId: string) {
  const db = ensureDb();
  const [allRes, earnedRes, notifRes] = await Promise.all([
    db.from('achievements').select('*').order('points_reward'),
    db
      .from('student_achievements')
      .select('*, achievement:achievements(*)')
      .eq('student_id', studentId)
      .order('earned_at', { ascending: false }),
    db
      .from('notifications')
      .select('*')
      .eq('user_id', studentId)
      .order('created_at', { ascending: false })
      .limit(20),
  ]);

  if (allRes.error) throw allRes.error;
  if (earnedRes.error) throw earnedRes.error;

  return {
    allAchievements: (allRes.data ?? []) as Achievement[],
    earnedAchievements: (earnedRes.data ?? []) as StudentAchievement[],
    notifications: (notifRes.data ?? []) as AppNotification[],
  };
}

export async function markNotificationRead(id: string) {
  const db = ensureDb();
  await db.from('notifications').update({ is_read: true }).eq('id', id);
}

/**
 * Evaluates student milestones and awards earned badges idempotently.
 */
export async function evaluateAndAwardAchievements(params: {
  studentId: string;
  goals: DailyGoal[];
  testResults: TestResult[];
  chapterProgress: StudentChapterProgress[];
  streakDays: number;
}) {
  if (!supabase) return;
  const db = supabase;

  const { data: allBadges } = await db.from('achievements').select('*');
  const { data: existingEarned } = await db
    .from('student_achievements')
    .select('achievement_id')
    .eq('student_id', params.studentId);

  if (!allBadges) return;
  const earnedIds = new Set((existingEarned ?? []).map((e) => e.achievement_id));
  const todayStr = new Date().toISOString().slice(0, 10);
  const todaysGoals = params.goals.filter((g) => g.assigned_date === todayStr);
  const todayAllDone =
    todaysGoals.length > 0 && todaysGoals.every((g) => g.is_completed);

  const completedCount = params.goals.filter((g) => g.is_completed).length;
  const weeklyRate =
    params.goals.length > 0 ? Math.round((completedCount / params.goals.length) * 100) : 0;

  const totalRevisions = params.chapterProgress.reduce(
    (sum, p) => sum + (p.revision_count || 0),
    0
  );

  const qualifies = (badge: Achievement): boolean => {
    switch (badge.criteria_type) {
      case 'daily_complete':
        return todayAllDone;
      case 'streak_days':
        return params.streakDays >= badge.criteria_value;
      case 'weekly_goal_rate':
        return params.goals.length >= 5 && weeklyRate >= badge.criteria_value;
      case 'revisions_count':
        return totalRevisions >= badge.criteria_value;
      case 'subject_score_maths':
        return params.testResults.some(
          (t) =>
            t.subject?.name.toLowerCase().includes('math') &&
            (t.marks_obtained / t.max_marks) * 100 >= badge.criteria_value
        );
      case 'subject_score_science':
        return params.testResults.some(
          (t) =>
            t.subject?.name.toLowerCase().includes('science') &&
            !t.subject?.name.toLowerCase().includes('social') &&
            (t.marks_obtained / t.max_marks) * 100 >= badge.criteria_value
        );
      default:
        return false;
    }
  };

  for (const badge of allBadges as Achievement[]) {
    if (!earnedIds.has(badge.id) && qualifies(badge)) {
      const { error } = await db.from('student_achievements').insert({
        student_id: params.studentId,
        achievement_id: badge.id,
      });
      if (!error) {
        await db.from('notifications').insert({
          user_id: params.studentId,
          title: `Badge Unlocked: ${badge.title}!`,
          message: `${badge.description} (+${badge.points_reward} pts)`,
          notification_type: 'achievement',
        });
      }
    }
  }
}

export async function updateStudentStreakOnGoalComplete(studentId: string, currentProfile: Profile) {
  const db = ensureDb();
  const today = new Date().toISOString().slice(0, 10);
  if (currentProfile.last_activity_date === today) return;

  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const nextStreak =
    currentProfile.last_activity_date === yesterday ? currentProfile.streak_days + 1 : 1;

  await db
    .from('profiles')
    .update({
      streak_days: nextStreak,
      last_activity_date: today,
      points: (currentProfile.points || 0) + 10,
    })
    .eq('id', studentId);
}

// STAFF / ADMIN QUERIES
export async function fetchAllProfilesWithRoles() {
  const db = ensureDb();
  const { data, error } = await db
    .from('profiles')
    .select('*, role:roles(*), branch:branches(*), board:boards(*), school_class:classes(*)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as Profile[];
}

export async function fetchAllRoles() {
  const db = ensureDb();
  const { data, error } = await db.from('roles').select('*');
  if (error) throw error;
  return (data ?? []) as Role[];
}

export async function fetchAllDailyGoalsStaff() {
  const db = ensureDb();
  const { data, error } = await db
    .from('daily_goals')
    .select('*, subject:subjects(*), chapter:chapters(*), student:profiles!daily_goals_student_id_fkey(*)')
    .order('assigned_date', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as DailyGoal[];
}

export async function fetchAllTestsAndResults() {
  const db = ensureDb();
  const [testsRes, resultsRes] = await Promise.all([
    db.from('tests').select('*').order('test_date', { ascending: false }),
    db
      .from('test_results')
      .select('*, test:tests(*), subject:subjects(*), student:profiles!test_results_student_id_fkey(*)')
      .order('created_at', { ascending: false }),
  ]);
  if (testsRes.error) throw testsRes.error;
  if (resultsRes.error) throw resultsRes.error;
  return {
    tests: (testsRes.data ?? []) as TestRecord[],
    results: (resultsRes.data ?? []) as unknown as TestResult[],
  };
}

export async function submitContactMessage(payload: {
  name: string;
  email: string;
  mobile_number?: string;
  class_name?: string;
  branch_name?: string;
  subject: string;
  message: string;
}) {
  const db = ensureDb();
  const { error } = await db.from('contact_messages').insert(payload);
  if (error) throw error;
}
