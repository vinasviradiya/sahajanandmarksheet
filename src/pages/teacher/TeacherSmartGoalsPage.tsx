import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Sparkles, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { activeRecommendationEngine, type SmartGoalSuggestion } from '../../lib/smartPlanner';
import { computeExamCountdown } from '../../lib/countdown';
import { createDailyGoal } from '../../lib/dataService';
import type { StaffOutletContext } from './TeacherShell';

export const TeacherSmartGoalsPage: React.FC = () => {
  const { user } = useAuth();
  const {
    students,
    subjects,
    chapters,
    examSettings,
    marksheets,
    dailyGoals,
    chapterProgress,
    testResults,
    refresh,
  } = useOutletContext<StaffOutletContext>();

  const [studentId, setStudentId] = useState('');
  const [suggestions, setSuggestions] = useState<SmartGoalSuggestion[]>([]);
  const [editedText, setEditedText] = useState<Record<string, string>>({});
  const [editedMinutes, setEditedMinutes] = useState<Record<string, number>>({});
  const [approvedKeys, setApprovedKeys] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!studentId && students.length > 0) {
      setStudentId(students[0].id);
    }
  }, [students, studentId]);

  useEffect(() => {
    if (!studentId || subjects.length === 0) return;

    const student = students.find((s) => s.id === studentId);
    const ms = marksheets.find((m) => m.student_id === studentId);
    const today = new Date().toISOString().slice(0, 10);
    const sGoalsToday = dailyGoals.filter(
      (g) => g.student_id === studentId && g.assigned_date === today
    );
    const sProg = chapterProgress.filter((p) => p.student_id === studentId);
    const sTests = testResults.filter((t) => t.student_id === studentId);
    const countdown = computeExamCountdown(examSettings?.exam_datetime);

    activeRecommendationEngine
      .generate({
        targetPercentage: ms?.target_percentage ?? 85,
        targetItems: ms?.items ?? [],
        subjects,
        chapters,
        chapterProgress: sProg,
        testResults: sTests,
        existingGoalsToday: sGoalsToday,
        previousCompletionRate: 75,
        remainingExamDays: countdown.isConfigured && !countdown.isCompleted ? countdown.days : null,
        dailyStudyMinutes: student?.daily_study_minutes ?? 180,
      })
      .then((res) => {
        setSuggestions(res);
        setApprovedKeys(new Set());
      });
  }, [
    studentId,
    students,
    subjects,
    chapters,
    marksheets,
    dailyGoals,
    chapterProgress,
    testResults,
    examSettings,
  ]);

  const handleApproveAssign = async (s: SmartGoalSuggestion) => {
    if (!user || !studentId) return;
    const desc = editedText[s.key] ?? s.task_description;
    const mins = editedMinutes[s.key] ?? s.study_duration_minutes;

    await createDailyGoal({
      student_id: studentId,
      subject_id: s.subject_id,
      chapter_id: s.chapter_id,
      task_description: desc,
      study_duration_minutes: mins,
      priority: s.priority,
      assigned_date: new Date().toISOString().slice(0, 10),
      goal_category: 'smart_suggested',
      approval_status: editedText[s.key] ? 'modified' : 'approved',
      suggestion_reason: s.suggestion_reason,
      created_by: user.id,
    });

    setApprovedKeys((prev) => new Set(prev).add(s.key));
    await refresh();
  };

  return (
    <div className="space-y-6">
      <div className="card-surface p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-academy-navy flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-academy-green" />
            Approve & Modify Smart Goal Suggestions
          </h2>
          <p className="text-sm text-slate-600">
            Review system-generated study suggestions per student, edit if needed, and approve directly without duplicating existing tasks.
          </p>
        </div>

        <select
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          className="input-field w-full sm:w-72"
        >
          {students.length === 0 ? (
            <option value="">No registered students yet</option>
          ) : (
            students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.full_name} ({s.student_code || s.email})
              </option>
            ))
          )}
        </select>
      </div>

      {suggestions.length === 0 ? (
        <div className="card-surface p-8 text-center text-sm text-slate-500">
          No pending smart suggestions for this student today.
        </div>
      ) : (
        <div className="space-y-3">
          {suggestions.map((s) => {
            const approved = approvedKeys.has(s.key);
            return (
              <div key={s.key} className="card-surface p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-navy-50 px-3 py-0.5 text-xs font-bold text-academy-navy">
                    {s.subject_name}
                  </span>
                  <span className="text-xs text-slate-500">{s.suggestion_reason}</span>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 items-center">
                  <input
                    type="text"
                    value={editedText[s.key] ?? s.task_description}
                    onChange={(e) =>
                      setEditedText((prev) => ({ ...prev, [s.key]: e.target.value }))
                    }
                    className="input-field flex-1"
                  />

                  <div className="flex items-center gap-1.5 shrink-0">
                    <Clock className="h-4 w-4 text-slate-400" />
                    <input
                      type="number"
                      min={15}
                      max={180}
                      value={editedMinutes[s.key] ?? s.study_duration_minutes}
                      onChange={(e) =>
                        setEditedMinutes((prev) => ({
                          ...prev,
                          [s.key]: Number(e.target.value) || 30,
                        }))
                      }
                      className="input-field w-20"
                    />
                    <span className="text-xs text-slate-600">mins</span>
                  </div>

                  <button
                    type="button"
                    disabled={approved}
                    onClick={() => handleApproveAssign(s)}
                    className={approved ? 'btn-outline shrink-0' : 'btn-green shrink-0'}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {approved ? 'Approved & Assigned' : 'Approve & Assign'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
