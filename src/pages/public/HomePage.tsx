import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Target,
  CalendarClock,
  CheckSquare,
  Sparkles,
  FileSpreadsheet,
  ArrowRight,
  MapPin,
  Phone,
  ShieldCheck,
  BookOpenCheck,
} from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { AcademyLogo } from '../../components/common/AcademyLogo';
import { fetchPublicReferenceData } from '../../lib/dataService';
import { computeExamCountdown } from '../../lib/countdown';
import { ACADEMY_BRAND, OFFICIAL_BRANCHES } from '../../lib/constants';
import type { Branch, ExamSettings, WebsiteBrandingSettings } from '../../types/database';

export const HomePage: React.FC = () => {
  const [branches, setBranches] = useState<Branch[]>(OFFICIAL_BRANCHES);
  const [examSettings, setExamSettings] = useState<ExamSettings | null>(null);
  const [branding, setBranding] = useState<WebsiteBrandingSettings | null>(null);
  const [nowTick, setNowTick] = useState(0);

  useEffect(() => {
    fetchPublicReferenceData().then((res) => {
      setBranches(res.branches);
      setExamSettings(res.examSettings);
      setBranding(res.branding);
    });
  }, []);

  useEffect(() => {
    const id = setInterval(() => setNowTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const countdown = React.useMemo(
    () => computeExamCountdown(examSettings?.exam_datetime, examSettings?.prep_start_datetime),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [examSettings, nowTick]
  );

  const features = [
    {
      icon: Target,
      title: 'Target Marksheet Generator',
      desc: 'Select 60%–99% or Custom targets and get an interactive subject-wise goal marksheet based on Admin-configured board rules.',
    },
    {
      icon: CalendarClock,
      title: 'Board Exam Countdown 2027',
      desc: 'Real-time Asia/Kolkata countdown to the official Admin-configured GSEB Board Examination date.',
    },
    {
      icon: CheckSquare,
      title: 'Teacher + Student Daily Goals',
      desc: 'Track Teacher-Assigned tasks, Smart Suggested study goals, and personal tasks with live daily completion percentage.',
    },
    {
      icon: Sparkles,
      title: 'Smart Study Recommendation Engine',
      desc: 'Rule-based diagnostics analyze test gaps, weak subjects, and pending chapters to suggest high-impact study sessions.',
    },
    {
      icon: BookOpenCheck,
      title: 'Syllabus & Revision Tracker',
      desc: 'Monitor chapter-by-chapter status across Not Started, In Progress, Completed, and Revision Required.',
    },
    {
      icon: FileSpreadsheet,
      title: 'A4 PDF Marksheets & Parent Reports',
      desc: 'Export branded Sahajanand Academy A4 PDFs for Goal Marksheets, Daily/Weekly reports, and Parent Progress reviews.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-academy-navy via-navy-800 to-navy-600 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(22,163,74,0.22),transparent_45%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
                {branding?.hero_badge || 'GSEB Standard 10 • Board Exam 2027'}
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl leading-tight">
                {ACADEMY_BRAND.name}
                <span className="mt-1 block text-emerald-300">
                  Smart Board Exam Goal Planner 2027
                </span>
              </h1>

              <p className="max-w-2xl text-base text-slate-200 sm:text-lg leading-relaxed">
                {branding?.announcement ||
                  'Set your board examination percentage target, generate your subject-wise goal marksheet, follow daily teacher and smart study goals, and achieve excellence in GSEB Standard 10.'}
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link to="/register" className="btn-green px-6 py-3 text-base">
                  Student Registration
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-emerald-400" />3 Branches in Katargam, Surat
                </span>
                <a
                  href={ACADEMY_BRAND.phoneHref}
                  className="inline-flex items-center gap-1.5 hover:text-emerald-300"
                >
                  <Phone className="h-4 w-4 text-emerald-400" />
                  {ACADEMY_BRAND.phoneDisplay}
                </a>
              </div>
            </div>

            {/* Live Countdown Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-white/15 bg-white p-6 text-slate-900 shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <AcademyLogo imgClassName="h-10 w-auto object-contain" />
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-academy-green">
                    IST (Asia/Kolkata)
                  </span>
                </div>

                <div className="mt-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-academy-green">
                    {examSettings?.motivational_heading || 'Your Board Exam Countdown 2027'}
                  </p>
                  <h2 className="mt-1 text-lg font-extrabold text-academy-navy">
                    {examSettings?.exam_name || 'GSEB SSC Board Examination 2027'}
                  </h2>

                  {!countdown.isConfigured ? (
                    <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                      <p className="font-bold">Official Exam Date Pending Configuration</p>
                      <p className="mt-1">
                        The live countdown activates automatically as soon as the Academy Admin sets
                        the official GSEB 2027 exam date in Exam Settings.
                      </p>
                    </div>
                  ) : countdown.isCompleted ? (
                    <div className="mt-4 rounded-2xl bg-emerald-50 p-4 text-center text-sm font-bold text-academy-emerald">
                      {countdown.motivationMessage}
                    </div>
                  ) : (
                    <div className="mt-4 grid grid-cols-4 gap-2.5 text-center">
                      {[
                        { label: 'Days', value: countdown.days },
                        { label: 'Hours', value: countdown.hours },
                        { label: 'Mins', value: countdown.minutes },
                        { label: 'Secs', value: countdown.seconds },
                      ].map((unit) => (
                        <div
                          key={unit.label}
                          className="rounded-2xl bg-academy-navy p-3 text-white shadow-sm"
                        >
                          <p className="text-2xl font-extrabold tabular-nums">
                            {String(unit.value).padStart(2, '0')}
                          </p>
                          <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                            {unit.label}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  <p className="mt-4 text-center text-xs font-semibold text-slate-600 italic">
                    “{examSettings?.motivational_subtext || 'Every Day Matters. Every Mark Counts.'}”
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Features */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-academy-emerald">
            Complete Goal Ecosystem
          </span>
          <h2 className="mt-3 text-2xl font-extrabold text-academy-navy sm:text-3xl">
            Built for Focused GSEB Standard 10 Preparation
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Connecting students, teachers, and parents on one transparent academic performance platform.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="card-surface p-6 transition hover:-translate-y-0.5 hover:shadow-soft"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-academy-navy">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-academy-navy">{feat.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <Footer branches={branches} />
    </div>
  );
};
