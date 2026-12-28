import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  CalendarClock,
  BookMarked,
  BookOpen,
  CheckSquare,
  Sparkles,
  ClipboardList,
  BarChart3,
  MapPin,
  Settings,
} from 'lucide-react';
import { DashboardLayout, type SidebarNavItem } from '../../components/common/DashboardLayout';
import { useStaffPortalData } from '../../hooks/useStaffData';

const ADMIN_NAV: SidebarNavItem[] = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Manage Students', to: '/admin/students', icon: Users },
  { label: 'Manage Teachers', to: '/admin/teachers', icon: GraduationCap },
  { label: 'Exam Settings', to: '/admin/exam-settings', icon: CalendarClock },
  { label: 'Manage Subjects', to: '/admin/subjects', icon: BookMarked },
  { label: 'Manage Chapters', to: '/admin/chapters', icon: BookOpen },
  { label: 'Assign Daily Goals', to: '/admin/assign-goals', icon: CheckSquare },
  { label: 'Smart Goal Suggestions', to: '/admin/smart-goals', icon: Sparkles },
  { label: 'Test Results', to: '/admin/test-results', icon: ClipboardList },
  { label: 'Performance Reports', to: '/admin/reports', icon: BarChart3 },
  { label: 'Branch Management', to: '/admin/branches', icon: MapPin },
  { label: 'Website Settings', to: '/admin/settings', icon: Settings },
];

export const AdminShell: React.FC = () => {
  const data = useStaffPortalData();
  const location = useLocation();
  const activeItem =
    ADMIN_NAV.find((i) => (i.end ? location.pathname === i.to : location.pathname.startsWith(i.to))) ??
    ADMIN_NAV[0];

  return (
    <DashboardLayout
      title={activeItem.label}
      roleLabel="Admin Portal"
      navItems={ADMIN_NAV}
    >
      <Outlet context={data} />
    </DashboardLayout>
  );
};
