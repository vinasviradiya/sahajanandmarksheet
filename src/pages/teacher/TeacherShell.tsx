import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CheckSquare,
  Sparkles,
  BookOpen,
  ClipboardList,
  FileSpreadsheet,
} from 'lucide-react';
import { DashboardLayout, type SidebarNavItem } from '../../components/common/DashboardLayout';
import { useStaffPortalData, type StaffPortalData } from '../../hooks/useStaffData';

const TEACHER_NAV: SidebarNavItem[] = [
  { label: 'Overview', to: '/teacher', icon: LayoutDashboard, end: true },
  { label: 'Assigned Students', to: '/teacher/students', icon: Users },
  { label: 'Assign Daily Goals', to: '/teacher/assign-goals', icon: CheckSquare },
  { label: 'Approve Smart Goals', to: '/teacher/smart-goals', icon: Sparkles },
  { label: 'Syllabus & Chapters', to: '/teacher/syllabus', icon: BookOpen },
  { label: 'Test Results', to: '/teacher/test-results', icon: ClipboardList },
  { label: 'Student Reports & Remarks', to: '/teacher/reports', icon: FileSpreadsheet },
];

export const TeacherShell: React.FC = () => {
  const data = useStaffPortalData();
  const location = useLocation();
  const activeItem =
    TEACHER_NAV.find((i) => (i.end ? location.pathname === i.to : location.pathname.startsWith(i.to))) ??
    TEACHER_NAV[0];

  return (
    <DashboardLayout
      title={activeItem.label}
      roleLabel="Teacher Portal"
      navItems={TEACHER_NAV}
    >
      <Outlet context={data} />
    </DashboardLayout>
  );
};

export type StaffOutletContext = StaffPortalData;
