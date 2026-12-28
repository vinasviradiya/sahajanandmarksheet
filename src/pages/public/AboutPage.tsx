import React, { useEffect, useState } from 'react';
import { Award, BookOpen, Compass, Users, Target, CheckCircle2 } from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { AcademyLogo } from '../../components/common/AcademyLogo';
import { fetchPublicReferenceData } from '../../lib/dataService';
import { OFFICIAL_BRANCHES } from '../../lib/constants';
import type { Branch } from '../../types/database';

export const AboutPage: React.FC = () => {
  const [branches, setBranches] = useState<Branch[]>(OFFICIAL_BRANCHES);

  useEffect(() => {
    fetchPublicReferenceData().then((res) => setBranches(res.branches));
  }, []);

  const pillars = [
    {
      icon: Target,
      title: 'Goal-First Academic Culture',
      desc: 'Every Standard 10 student starts with a realistic, subject-wise Target Marksheet instead of vague percentages.',
    },
    {
      icon: Users,
      title: 'Teacher-Mentored Daily Discipline',
      desc: 'Faculty assign targeted chapter tasks, monitor completion status, and provide timely remarks for steady improvement.',
    },
    {
      icon: BookOpen,
      title: 'Structured GSEB Syllabus Mastery',
      desc: 'Chapter-by-chapter tracking with Revision Required alerts ensures zero last-minute board exam panic.',
    },
    {
      icon: Award,
      title: 'Transparent Parent Reporting',
      desc: 'Downloadable A4 PDF progress reports keep parents updated on target gaps, daily consistency, and test trends.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <section className="bg-academy-navy py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col md:flex-row items-center gap-8 justify-between">
          <div className="max-w-2xl space-y-4">
            <span className="inline-flex rounded-full bg-academy-green/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
              About Sahajanand Academy
            </span>
            <h1 className="text-3xl font-extrabold sm:text-4xl">
              Learn Today, Lead Tomorrow.
            </h1>
            <p className="text-slate-200 leading-relaxed">
              Located across three accessible centers in Katargam, Surat, Sahajanand Academy is
              dedicated to mentoring GSEB Standard 10 students with structured classroom teaching,
              regular testing, and our Smart Board Exam Goal Planner 2027.
            </p>
          </div>
          <div className="rounded-3xl bg-white p-6 shadow-xl">
            <AcademyLogo imgClassName="h-16 w-auto object-contain" />
          </div>
        </div>
      </section>

      <main className="flex-1 mx-auto max-w-7xl px-4 py-14 sm:px-6 space-y-14">
        <div className="grid gap-6 sm:grid-cols-2">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="card-surface p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-academy-emerald">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-lg font-bold text-academy-navy">{p.title}</h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{p.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="card-surface p-6 sm:p-8 bg-gradient-to-r from-navy-50 to-emerald-50/70">
          <div className="flex items-start gap-4">
            <Compass className="h-7 w-7 shrink-0 text-academy-navy mt-1" />
            <div>
              <h3 className="text-xl font-extrabold text-academy-navy">
                Why Smart Board Exam Goal Planner 2027?
              </h3>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2 text-sm text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-academy-green shrink-0" />
                  Admin-configured official subject & marking schemes
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-academy-green shrink-0" />
                  Weekly, Chapter, Monthly, Prelim & Mock Board tracking
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-academy-green shrink-0" />
                  Rule-based smart study recommendations without duplicates
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-academy-green shrink-0" />
                  Strict student record privacy and role-based security
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      <Footer branches={branches} />
    </div>
  );
};
