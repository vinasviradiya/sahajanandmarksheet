import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, Phone, LayoutDashboard, Globe } from 'lucide-react';
import { AcademyLogo } from './AcademyLogo';
import { ACADEMY_BRAND } from '../../lib/constants';
import { useAuth } from '../../contexts/AuthContext';

export const Navbar: React.FC = () => {
  const [open, setOpen] = useState(false);
  const { user, role } = useAuth();

  const dashboardPath =
    role === 'admin' ? '/admin' : role === 'teacher' ? '/teacher' : '/student';

  const navItems = [
    { label: 'Home', to: '/' },
    { label: 'Student Registration', to: '/register' },
    { label: 'About Academy', to: '/about' },
    { label: 'Contact Us', to: '/contact' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="bg-academy-navy px-4 py-1.5 text-xs text-slate-100">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <span className="font-medium text-emerald-300">
            GSEB Standard 10 • Smart Board Exam Goal Planner 2027
          </span>
          <div className="flex items-center gap-4">
            <a
              href={ACADEMY_BRAND.websiteHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold hover:text-emerald-300"
            >
              <Globe className="h-3.5 w-3.5" />
              Website
            </a>
            <a
              href={ACADEMY_BRAND.phoneHref}
              className="inline-flex items-center gap-1.5 font-semibold hover:text-emerald-300"
            >
              <Phone className="h-3.5 w-3.5" />
              {ACADEMY_BRAND.phoneDisplay}
            </a>
            <a
              href={ACADEMY_BRAND.whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-academy-green px-2.5 py-0.5 text-[11px] font-semibold text-white hover:bg-academy-emerald"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="shrink-0">
          <AcademyLogo imgClassName="h-16 w-auto object-contain sm:h-20" />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-navy-50 text-academy-navy'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-academy-navy'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          {user && (
            <Link to={dashboardPath} className="btn-green ml-2">
              <LayoutDashboard className="h-4 w-4" />
              Open Dashboard
            </Link>
          )}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-xl p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
          aria-label="Toggle Menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                    isActive
                      ? 'bg-navy-50 text-academy-navy'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            {user && (
              <Link
                to={dashboardPath}
                onClick={() => setOpen(false)}
                className="btn-green mt-2"
              >
                <LayoutDashboard className="h-4 w-4" />
                Open Dashboard
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
