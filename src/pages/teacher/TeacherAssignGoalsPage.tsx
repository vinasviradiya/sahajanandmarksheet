import React, { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { CheckSquare, Plus, Trash2, Edit3, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { createDailyGoal, deleteDailyGoal, updateDailyGoal } from '../../lib/dataService';
import { supabase } from '../../lib/supabase';
import type { DailyGoal, GoalPriority } from '../../types/database';
import type { StaffOutletContext } from './TeacherShell';

export const TeacherAssignGoalsPage: React.FC = () => {
  const { user } = useAuth();
  const { students, branches, subjects, chapters, dailyGoals, refresh } =
    useOutletContext<StaffOutletContext>();

  const today = new Date().toISOString().slice(0, 10);
  const [targetScope, setTargetScope] = useState<'individual' | 'entire_class'>('individual');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [branchFilter, setBranchFilter] = useState('all');
  const [subjectId, setSubjectId] = useState('');
  const [chapterId, setChapterId] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [duration, setDuration] = useState(45);
  const [priority, setPriority] = useState<GoalPriority>('high');
  const [assignedDate, setAssignedDate] = useState(today);
  const [deadline, setDeadline] = useState('');
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filteredChapters = useMemo(
    () => chapters.filter((c) => !subjectId || c.subject_id === subjectId),
    [chapters, subjectId]
  );

  const targetStudents = useMemo(
    () =>
      students.filter((s) => branchFilter === 'all' || s.branch_id === branchFilter),
    [students, branchFilter]
  );

  const displayedGoals = useMemo(() => {
    return dailyGoals.filter((g) => {
      if (statusFilter === 'pending' && g.is_completed) return false;
      if (statusFilter === 'completed' && !g.is_completed) return false;
      return true;
    });
  }, [dailyGoals, statusFilter]);

  const resetForm = () => {
    setEditingGoalId(null);
    setTaskDescription('');
    setDuration(45);
    setPriority('high');
    setDeadline('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !taskDescription.trim()) return;
    setSubmitting(true);
    setFeedback(null);

    try {
      if (editingGoalId) {
        await updateDailyGoal(editingGoalId, {
          subject_id: subjectId || null,
          chapter_id: chapterId || null,
          task_description: taskDescription.trim(),
          study_duration_minutes: duration,
          priority,
          assigned_date: assignedDate,
          deadline: deadline ? new Date(deadline).toISOString() : null,
        });
        setFeedback('Assigned goal updated.');
      } else {
        const recipients =
          targetScope === 'individual'
            ? students.filter((s) => s.id === selectedStudentId)
            : targetStudents;

        for (const st of recipients) {
          // Avoid duplicate assignment on the same date
          const alreadyExists = dailyGoals.some(
            (g) =>
              g.student_id === st.id &&
              g.assigned_date === assignedDate &&
              g.task_description.trim().toLowerCase() === taskDescription.trim().toLowerCase()
          );
          if (alreadyExists) continue;

          await createDailyGoal({
            student_id: st.id,
            subject_id: subjectId || null,
            chapter_id: chapterId || null,
            task_description: taskDescription.trim(),
            study_duration_minutes: duration,
            priority,
            assigned_date: assignedDate,
            deadline: deadline ? new Date(deadline).toISOString() : null,
            goal_category: 'teacher_assigned',
            approval_status: 'approved',
            created_by: user.id,
          });

          if (supabase) {
            await supabase.from('notifications').insert({
              user_id: st.id,
              title: 'New Teacher Study Goal Assigned',
              message: `${taskDescription.trim()} (${duration} mins) scheduled for ${assignedDate}`,
              notification_type: 'goal',
            });
          }
        }
        setFeedback(`Goal assigned to ${recipients.length} student(s).`);
      }
      resetForm();
      await refresh();
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (g: DailyGoal) => {
    setEditingGoalId(g.id);
    setSubjectId(g.subject_id || '');
    setChapterId(g.chapter_id || '');
    setTaskDescription(g.task_description);
    setDuration(g.study_duration_minutes);
    setPriority(g.priority);
    setAssignedDate(g.assigned_date);
    setDeadline(g.deadline ? g.deadline.slice(0, 16) : '');
  };

  const handleDelete = async (id: string) => {
    await deleteDailyGoal(id);
    await refresh();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <form onSubmit={handleSubmit} className="card-surface p-5 space-y-4">
          <h2 className="text-lg font-extrabold text-academy-navy flex items-center gap-2">
            <CheckSquare className="h-5 w-5 text-academy-green" />
            {editingGoalId ? 'Edit Assigned Goal' : 'Assign Daily Goal'}
          </h2>

          {feedback && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-900">
              {feedback}
            </div>
          )}

          {!editingGoalId && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTargetScope('individual')}
                  className={`rounded-xl py-2 text-xs font-bold ${
                    targetScope === 'individual'
                      ? 'bg-academy-navy text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  Individual Student
                </button>
                <button
                  type="button"
                  onClick={() => setTargetScope('entire_class')}
                  className={`rounded-xl py-2 text-xs font-bold ${
                    targetScope === 'entire_class'
                      ? 'bg-academy-navy text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  Entire Class / Branch
                </button>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600">Branch Filter</label>
                <select
                  value={branchFilter}
                  onChange={(e) => setBranchFilter(e.target.value)}
                  className="input-field"
                >
                  <option value="all">All Branches</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              {targetScope === 'individual' && (
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    Select Student *
                  </label>
                  <select
                    required
                    value={selectedStudentId}
                    onChange={(e) => setSelectedStudentId(e.target.value)}
                    className="input-field"
                  >
                    <option value="">Choose a student...</option>
                    {targetStudents.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.full_name} ({s.student_code || s.email})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Subject</label>
              <select
                value={subjectId}
                onChange={(e) => {
                  setSubjectId(e.target.value);
                  setChapterId('');
                }}
                className="input-field"
              >
                <option value="">General</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Chapter</label>
              <select
                value={chapterId}
                onChange={(e) => setChapterId(e.target.value)}
                className="input-field"
              >
                <option value="">Optional</option>
                {filteredChapters.map((c) => (
                  <option key={c.id} value={c.id}>
                    Ch {c.chapter_number}: {c.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">
              Task Description *
            </label>
            <input
              type="text"
              required
              value={taskDescription}
              onChange={(e) => setTaskDescription(e.target.value)}
              placeholder="e.g. Science – Electricity Numericals Practice"
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Duration (Mins)</label>
              <input
                type="number"
                min={10}
                max={360}
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as GoalPriority)}
                className="input-field"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Assigned Date</label>
              <input
                type="date"
                value={assignedDate}
                onChange={(e) => setAssignedDate(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Deadline</label>
              <input
                type="datetime-local"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button type="submit" disabled={submitting} className="btn-green flex-1">
              <Plus className="h-4 w-4" />
              {editingGoalId ? 'Update Goal' : 'Assign Daily Goal'}
            </button>
            {editingGoalId && (
              <button type="button" onClick={resetForm} className="btn-outline">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Assigned Goals Monitor */}
      <div className="lg:col-span-7 space-y-4">
        <div className="card-surface p-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-extrabold text-academy-navy">
            Monitor Task Completion ({displayedGoals.length})
          </h3>
          <div className="flex gap-1.5">
            {(['all', 'pending', 'completed'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold capitalize ${
                  statusFilter === st
                    ? 'bg-academy-navy text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          {displayedGoals.slice(0, 40).map((g) => (
            <div key={g.id} className="card-surface p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                  <span className="text-academy-navy">
                    {g.student?.full_name || 'Student'}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">
                    {g.goal_category.replace('_', ' ')}
                  </span>
                  {g.subject && (
                    <span className="rounded-full bg-navy-50 px-2 py-0.5 text-academy-navy">
                      {g.subject.name}
                    </span>
                  )}
                </div>
                <p className="mt-1 font-bold text-sm text-slate-900">{g.task_description}</p>
                <p className="mt-0.5 text-xs text-slate-500 flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {g.study_duration_minutes} mins
                  </span>
                  <span>{g.assigned_date}</span>
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                    g.is_completed
                      ? 'bg-emerald-100 text-academy-emerald'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {g.is_completed && <CheckCircle2 className="h-3 w-3" />}
                  {g.is_completed ? 'Done' : 'Pending'}
                </span>
                <button
                  type="button"
                  onClick={() => handleEdit(g)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(g.id)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
