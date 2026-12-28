import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/common/ProtectedRoute';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';
import { AboutPage } from './pages/public/AboutPage';
import { ContactPage } from './pages/public/ContactPage';

// Student Pages
import { StudentShell } from './pages/student/StudentShell';
import { StudentOverviewPage } from './pages/student/StudentOverviewPage';
import { GoalMarksheetPage } from './pages/student/GoalMarksheetPage';
import { ExamCountdownPage } from './pages/student/ExamCountdownPage';
import { DailyGoalsPage } from './pages/student/DailyGoalsPage';
import { SmartPlannerPage } from './pages/student/SmartPlannerPage';
import { TestPerformancePage } from './pages/student/TestPerformancePage';
import { SyllabusTrackerPage } from './pages/student/SyllabusTrackerPage';
import { RevisionPlannerPage } from './pages/student/RevisionPlannerPage';
import { StudentReportsPage } from './pages/student/StudentReportsPage';
import { StudentProfilePage } from './pages/student/StudentProfilePage';

// Teacher Pages
import { TeacherShell } from './pages/teacher/TeacherShell';
import { TeacherOverviewPage } from './pages/teacher/TeacherOverviewPage';
import { TeacherStudentsPage } from './pages/teacher/TeacherStudentsPage';
import { TeacherAssignGoalsPage } from './pages/teacher/TeacherAssignGoalsPage';
import { TeacherSmartGoalsPage } from './pages/teacher/TeacherSmartGoalsPage';
import { TeacherSyllabusPage } from './pages/teacher/TeacherSyllabusPage';
import { TeacherTestsPage } from './pages/teacher/TeacherTestsPage';
import { TeacherReportsPage } from './pages/teacher/TeacherReportsPage';

// Admin Pages
import { AdminShell } from './pages/admin/AdminShell';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminStudentsPage } from './pages/admin/AdminStudentsPage';
import { AdminTeachersPage } from './pages/admin/AdminTeachersPage';
import { AdminExamSettingsPage } from './pages/admin/AdminExamSettingsPage';
import { AdminSubjectsPage } from './pages/admin/AdminSubjectsPage';
import { AdminBranchesPage } from './pages/admin/AdminBranchesPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />

          {/* Student Dashboard (10 items) */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<StudentOverviewPage />} />
            <Route path="marksheet" element={<GoalMarksheetPage />} />
            <Route path="countdown" element={<ExamCountdownPage />} />
            <Route path="daily-goals" element={<DailyGoalsPage />} />
            <Route path="smart-planner" element={<SmartPlannerPage />} />
            <Route path="performance" element={<TestPerformancePage />} />
            <Route path="syllabus" element={<SyllabusTrackerPage />} />
            <Route path="revision" element={<RevisionPlannerPage />} />
            <Route path="reports" element={<StudentReportsPage />} />
            <Route path="profile" element={<StudentProfilePage />} />
          </Route>

          {/* Teacher Dashboard (7 items) */}
          <Route
            path="/teacher"
            element={
              <ProtectedRoute allowedRoles={['teacher', 'admin']}>
                <TeacherShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<TeacherOverviewPage />} />
            <Route path="students" element={<TeacherStudentsPage />} />
            <Route path="assign-goals" element={<TeacherAssignGoalsPage />} />
            <Route path="smart-goals" element={<TeacherSmartGoalsPage />} />
            <Route path="syllabus" element={<TeacherSyllabusPage />} />
            <Route path="test-results" element={<TeacherTestsPage />} />
            <Route path="reports" element={<TeacherReportsPage />} />
          </Route>

          {/* Admin Dashboard (12 items) */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminOverviewPage />} />
            <Route path="students" element={<AdminStudentsPage />} />
            <Route path="teachers" element={<AdminTeachersPage />} />
            <Route path="exam-settings" element={<AdminExamSettingsPage />} />
            <Route path="subjects" element={<AdminSubjectsPage />} />
            <Route path="chapters" element={<TeacherSyllabusPage />} />
            <Route path="assign-goals" element={<TeacherAssignGoalsPage />} />
            <Route path="smart-goals" element={<TeacherSmartGoalsPage />} />
            <Route path="test-results" element={<TeacherTestsPage />} />
            <Route path="reports" element={<TeacherReportsPage />} />
            <Route path="branches" element={<AdminBranchesPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
