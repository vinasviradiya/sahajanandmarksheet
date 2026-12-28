import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  evaluateAndAwardAchievements,
  fetchPublicReferenceData,
  fetchStudentAchievementsData,
  fetchStudentActiveMarksheet,
  fetchStudentDailyGoals,
  fetchStudentSyllabusProgress,
  fetchStudentTestResults,
  fetchSubjectsAndChapters,
  fetchTeacherRemarks,
} from '../lib/dataService';
import type {
  Achievement,
  AppNotification,
  Chapter,
  DailyGoal,
  ExamSettings,
  StudentAchievement,
  StudentChapterProgress,
  Subject,
  TargetMarksheet,
  TeacherRemark,
  TestResult,
} from '../types/database';

export interface StudentPortalData {
  subjects: Subject[];
  chapters: Chapter[];
  examSettings: ExamSettings | null;
  marksheet: TargetMarksheet | null;
  dailyGoals: DailyGoal[];
  chapterProgress: StudentChapterProgress[];
  testResults: TestResult[];
  teacherRemarks: TeacherRemark[];
  allAchievements: Achievement[];
  earnedAchievements: StudentAchievement[];
  notifications: AppNotification[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useStudentPortalData(): StudentPortalData {
  const { user, profile, refreshProfile } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [examSettings, setExamSettings] = useState<ExamSettings | null>(null);
  const [marksheet, setMarksheet] = useState<TargetMarksheet | null>(null);
  const [dailyGoals, setDailyGoals] = useState<DailyGoal[]>([]);
  const [chapterProgress, setChapterProgress] = useState<StudentChapterProgress[]>([]);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [teacherRemarks, setTeacherRemarks] = useState<TeacherRemark[]>([]);
  const [allAchievements, setAllAchievements] = useState<Achievement[]>([]);
  const [earnedAchievements, setEarnedAchievements] = useState<StudentAchievement[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [refRes, subjChapRes, msRes, goalsRes, progRes, testsRes, remarksRes, achRes] =
        await Promise.all([
          fetchPublicReferenceData(),
          fetchSubjectsAndChapters(profile?.class_id, profile?.board_id),
          fetchStudentActiveMarksheet(user.id),
          fetchStudentDailyGoals(user.id),
          fetchStudentSyllabusProgress(user.id),
          fetchStudentTestResults(user.id),
          fetchTeacherRemarks(user.id),
          fetchStudentAchievementsData(user.id),
        ]);

      setExamSettings(refRes.examSettings);
      setSubjects(subjChapRes.subjects);
      setChapters(subjChapRes.chapters);
      setMarksheet(msRes);
      setDailyGoals(goalsRes);
      setChapterProgress(progRes);
      setTestResults(testsRes);
      setTeacherRemarks(remarksRes);
      setAllAchievements(achRes.allAchievements);
      setEarnedAchievements(achRes.earnedAchievements);
      setNotifications(achRes.notifications);

      await evaluateAndAwardAchievements({
        studentId: user.id,
        goals: goalsRes,
        testResults: testsRes,
        chapterProgress: progRes,
        streakDays: profile?.streak_days ?? 0,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load student data');
    } finally {
      setLoading(false);
    }
  }, [user, profile?.class_id, profile?.board_id, profile?.streak_days]);

  useEffect(() => {
    load();
  }, [load]);

  const refresh = useCallback(async () => {
    await refreshProfile();
    await load();
  }, [load, refreshProfile]);

  return {
    subjects,
    chapters,
    examSettings,
    marksheet,
    dailyGoals,
    chapterProgress,
    testResults,
    teacherRemarks,
    allAchievements,
    earnedAchievements,
    notifications,
    loading,
    error,
    refresh,
  };
}
