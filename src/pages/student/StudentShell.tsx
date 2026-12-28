import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Target,
  CalendarClock,
  CheckSquare,
  Sparkles,
  BarChart3,
  BookOpen,
  RotateCcw,
  FileText,
  User,
} from 'lucide-react';
import { DashboardLayout, type SidebarNavItem } from '../../components/common/DashboardLayout';
import { useStudentPortalData, type StudentPortalData } from '../../hooks/useStudentData';

const STUDENT_NAV: SidebarNavItem[] = [
  { label: 'Dashboard', to: '/student', icon: LayoutDashboard, end: true },
  { label: 'My Goal Marksheet', to: '/student/marksheet', icon: Target },
  { label: 'Board Exam Countdown', to: '/student/countdown', icon: CalendarClock },
  { label: 'Daily Goals', to: '/student/daily-goals', icon: CheckSquare },
  { label: 'Smart Study Planner', to: '/student/smart-planner', icon: Sparkles },
  { label: 'Test Performance', to: '/student/performance', icon: BarChart3 },
  { label: 'Syllabus Tracker', to: '/student/syllabus', icon: BookOpen },
  { label: 'Revision Planner', to: '/student/revision', icon: RotateCcw },
  { label: 'My Reports', to: '/student/reports', icon: FileText },
  { label: 'Profile', to: '/student/profile', icon: User },
];

export const StudentShell: React.FC = () => {
  const data = useStudentPortalData();
  const location = useLocation();
  const activeItem =
    STUDENT_NAV.find((i) => (i.end ? location.pathname === i.to : location.pathname.startsWith(i.to))) ??
    STUDENT_NAV[0];

  return (
    <DashboardLayout
      title={activeItem.label}
      roleLabel="Student Portal"
      navItems={STUDENT_NAV}
      notifications={data.notifications}
      onNotificationRead={data.refresh}
    >
      <Outlet context={data} />
    </DashboardLayout>
  );
};

export type StudentOutletContext = StudentPortalData;
