import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  fetchAllDailyGoalsStaff,
  fetchAllProfilesWithRoles,
  fetchAllRoles,
  fetchAllSubjectsAndChaptersAdmin,
  fetchAllTestsAndResults,
  fetchPublicReferenceData,
} from '../lib/dataService';
import type {
  Board,
  Branch,
  Chapter,
  DailyGoal,
  ExamSettings,
  Profile,
  Role,
  SchoolClass,
  StudentChapterProgress,
  Subject,
  TargetMarksheet,
  TeacherRemark,
  TestRecord,
  TestResult,
  WebsiteBrandingSettings,
} from '../types/database';

export interface StaffPortalData {
  profiles: Profile[];
  students: Profile[];
  teachers: Profile[];
  roles: Role[];
  branches: Branch[];
  boards: Board[];
  classes: SchoolClass[];
  subjects: Subject[];
  chapters: Chapter[];
  examSettings: ExamSettings | null;
  branding: WebsiteBrandingSettings | null;
  dailyGoals: DailyGoal[];
  tests: TestRecord[];
  testResults: TestResult[];
  marksheets: TargetMarksheet[];
  chapterProgress: StudentChapterProgress[];
  remarks: TeacherRemark[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useStaffPortalData(): StaffPortalData {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [boards, setBoards] = useState<Board[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [examSettings, setExamSettings] = useState<ExamSettings | null>(null);
  const [branding, setBranding] = useState<WebsiteBrandingSettings | null>(null);
  const [dailyGoals, setDailyGoals] = useState<DailyGoal[]>([]);
  const [tests, setTests] = useState<TestRecord[]>([]);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [marksheets, setMarksheets] = useState<TargetMarksheet[]>([]);
  const [chapterProgress, setChapterProgress] = useState<StudentChapterProgress[]>([]);
  const [remarks, setRemarks] = useState<TeacherRemark[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [
        profRes,
        rolesRes,
        refRes,
        subjChapRes,
        goalsRes,
        testsRes,
        msRes,
        progRes,
        remRes,
      ] = await Promise.all([
        fetchAllProfilesWithRoles(),
        fetchAllRoles(),
        fetchPublicReferenceData(),
        fetchAllSubjectsAndChaptersAdmin(),
        fetchAllDailyGoalsStaff(),
        fetchAllTestsAndResults(),
        supabase.from('target_marksheets').select('*, items:target_marksheet_items(*)').eq('is_active', true),
        supabase.from('student_chapter_progress').select('*'),
        supabase.from('teacher_remarks').select('*').order('created_at', { ascending: false }),
      ]);

      setProfiles(profRes);
      setRoles(rolesRes);
      setBranches(refRes.branches);
      setBoards(refRes.boards);
      setClasses(refRes.classes);
      setExamSettings(refRes.examSettings);
      setBranding(refRes.branding);
      setSubjects(subjChapRes.subjects);
      setChapters(subjChapRes.chapters);
      setDailyGoals(goalsRes);
      setTests(testsRes.tests);
      setTestResults(testsRes.results);
      setMarksheets((msRes.data ?? []) as TargetMarksheet[]);
      setChapterProgress((progRes.data ?? []) as StudentChapterProgress[]);
      setRemarks((remRes.data ?? []) as TeacherRemark[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load staff data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const students = profiles.filter((p) => p.role?.name === 'student');
  const teachers = profiles.filter((p) => p.role?.name === 'teacher');

  return {
    profiles,
    students,
    teachers,
    roles,
    branches,
    boards,
    classes,
    subjects,
    chapters,
    examSettings,
    branding,
    dailyGoals,
    tests,
    testResults,
    marksheets,
    chapterProgress,
    remarks,
    loading,
    error,
    refresh: load,
  };
}
