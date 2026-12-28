export type UserRole = 'student' | 'teacher' | 'admin';

export interface Role {
  id: string;
  name: UserRole;
  description: string | null;
}

export interface Board {
  id: string;
  code: string;
  name: string;
  description: string | null;
  is_active: boolean;
}

export interface SchoolClass {
  id: string;
  slug: string;
  name: string;
  category: string;
  standard_number: number;
  description: string | null;
  is_active: boolean;
}

export interface Branch {
  id: string;
  branch_number: number;
  name: string;
  address: string;
  city: string;
  phone: string;
  whatsapp_url: string;
  maps_url: string;
  is_active: boolean;
}

export interface Profile {
  id: string;
  role_id: string;
  full_name: string;
  display_name: string;
  email: string;
  mobile_number: string | null;
  avatar_url: string | null;
  student_code: string | null;
  school_name: string | null;
  branch_id: string | null;
  board_id: string | null;
  class_id: string | null;
  academic_year: string;
  daily_study_minutes: number;
  assigned_teacher_id: string | null;
  points: number;
  streak_days: number;
  last_activity_date: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  role?: Role;
  branch?: Branch;
  board?: Board;
  school_class?: SchoolClass;
}

export interface Subject {
  id: string;
  class_id: string;
  board_id: string;
  code: string;
  name: string;
  description: string | null;
  icon_name: string;
  color_hex: string;
  academic_year: string;
  max_marks: number;
  theory_max_marks: number;
  internal_max_marks: number;
  has_practical: boolean;
  passing_marks: number;
  assessment_rule: string | null;
  is_active: boolean;
  display_order: number;
}

export interface Chapter {
  id: string;
  subject_id: string;
  chapter_number: number;
  title: string;
  introduction: string | null;
  estimated_hours: number;
  weightage_marks: number;
  academic_year: string;
  is_published: boolean;
  display_order: number;
}

export interface ExamSettings {
  id: string;
  exam_name: string;
  board_id: string | null;
  class_id: string | null;
  academic_year: string;
  exam_datetime: string | null;
  prep_start_datetime: string | null;
  timezone: string;
  motivational_heading: string;
  motivational_subtext: string;
  is_active: boolean;
  updated_at: string;
}

export interface TargetMarksheet {
  id: string;
  student_id: string;
  student_name: string;
  board_id: string | null;
  class_id: string | null;
  academic_year: string;
  target_preset: string;
  target_percentage: number;
  total_max_marks: number;
  total_target_marks: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  items?: TargetMarksheetItem[];
}

export interface TargetMarksheetItem {
  id?: string;
  marksheet_id?: string;
  subject_id: string;
  subject_name: string;
  max_marks: number;
  theory_max_marks: number;
  internal_max_marks: number;
  target_theory_marks: number;
  target_internal_marks: number;
  target_total_marks: number;
}

export type GoalCategory = 'teacher_assigned' | 'smart_suggested' | 'student_personal';
export type GoalPriority = 'low' | 'medium' | 'high';
export type ApprovalStatus = 'pending' | 'approved' | 'modified' | 'rejected';

export interface DailyGoal {
  id: string;
  student_id: string;
  subject_id: string | null;
  chapter_id: string | null;
  task_description: string;
  study_duration_minutes: number;
  priority: GoalPriority;
  deadline: string | null;
  assigned_date: string;
  is_completed: boolean;
  completed_at: string | null;
  goal_category: GoalCategory;
  approval_status: ApprovalStatus;
  suggestion_reason: string | null;
  created_by: string | null;
  approved_by: string | null;
  created_at: string;
  subject?: Subject;
  chapter?: Chapter;
  student?: Profile;
}

export type ChapterStatus = 'not_started' | 'in_progress' | 'completed' | 'revision_required';

export interface StudentChapterProgress {
  id: string;
  student_id: string;
  subject_id: string;
  chapter_id: string;
  status: ChapterStatus;
  revision_count: number;
  last_revised_at: string | null;
  notes: string | null;
  updated_at: string;
}

export type TestType =
  | 'Weekly Test'
  | 'Chapter Test'
  | 'Monthly Test'
  | 'Preliminary Exam'
  | 'Mock Board Exam';

export interface TestRecord {
  id: string;
  title: string;
  test_type: TestType;
  class_id: string | null;
  board_id: string | null;
  branch_id: string | null;
  subject_id: string | null;
  chapter_id: string | null;
  test_date: string;
  max_marks: number;
  academic_year: string;
  created_at: string;
}

export interface TestResult {
  id: string;
  test_id: string;
  student_id: string;
  subject_id: string;
  marks_obtained: number;
  max_marks: number;
  remarks: string | null;
  created_at: string;
  test?: TestRecord;
  subject?: Subject;
  student?: Profile;
}

export interface TeacherRemark {
  id: string;
  student_id: string;
  teacher_id: string | null;
  academic_year: string;
  remark_text: string;
  improvement_suggestion: string | null;
  created_at: string;
}

export interface Achievement {
  id: string;
  code: string;
  title: string;
  description: string;
  icon_name: string;
  badge_color: string;
  points_reward: number;
  criteria_type: string;
  criteria_value: number;
}

export interface StudentAchievement {
  id: string;
  student_id: string;
  achievement_id: string;
  earned_at: string;
  achievement?: Achievement;
}

export interface AppNotification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  notification_type: 'goal' | 'achievement' | 'exam' | 'test' | 'info';
  is_read: boolean;
  created_at: string;
}

export interface WebsiteBrandingSettings {
  academy_name: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  academic_year: string;
  hero_badge: string;
  announcement: string;
}
