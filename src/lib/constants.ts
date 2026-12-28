import type { Branch, ExamSettings } from '../types/database';

export const ACADEMY_BRAND = {
  name: 'Sahajanand Academy',
  platformTitle: 'SAHAJANAND ACADEMY – SMART BOARD EXAM GOAL PLANNER 2027',
  tagline: 'Learn Today, Lead Tomorrow.',
  phoneDisplay: '+91 98247 29068',
  phoneHref: 'tel:+919824729068',
  whatsappHref: 'https://wa.me/919824729068',
  websiteHref: 'https://sahajanand.academy.vercel.app',
  logoPath: '/assets/InShot_20250512_173153296-removebg-preview.png',
  timezone: 'Asia/Kolkata',
  defaultAcademicYear: '2026-27',
  copyright: '© 2026–2027 Sahajanand Academy. All Rights Reserved.',
};

export const DEFAULT_EXAM_SETTINGS: ExamSettings = {
  id: 'default-board-exam-2027',
  exam_name: 'GSEB SSC Board Examination 2027',
  board_id: null,
  class_id: null,
  academic_year: '2026-27',
  exam_datetime: '2027-03-02T09:00:00+05:30',
  prep_start_datetime: '2026-04-01T09:00:00+05:30',
  timezone: 'Asia/Kolkata',
  motivational_heading: 'Your Board Exam Countdown 2027',
  motivational_subtext: 'Every Day Matters. Every Mark Counts.',
  is_active: true,
  updated_at: '2026-12-26T00:00:00+05:30',
};

export const OFFICIAL_BRANCHES: Branch[] = [
  {
    id: 'branch-1',
    branch_number: 1,
    name: 'Branch 1 – Ambatalavadi, Katargam',
    address: '49, Panchdev Society, Ambatalavadi, Katargam, Surat, Gujarat, India.',
    city: 'Surat, Gujarat, India',
    phone: '+91 98247 29068',
    whatsapp_url: 'https://wa.me/919824729068',
    maps_url:
      'https://www.google.com/maps/search/?api=1&query=49+Panchdev+Society+Ambatalavadi+Katargam+Surat+Gujarat+India',
    is_active: true,
  },
  {
    id: 'branch-2',
    branch_number: 2,
    name: 'Branch 2 – New Katargam, Variyav',
    address: '310–311, Radhika Point, New Katargam, Variyav, Surat, Gujarat, India.',
    city: 'Surat, Gujarat, India',
    phone: '+91 98247 29068',
    whatsapp_url: 'https://wa.me/919824729068',
    maps_url:
      'https://www.google.com/maps/search/?api=1&query=Radhika+Point+New+Katargam+Variyav+Surat+Gujarat+India',
    is_active: true,
  },
  {
    id: 'branch-3',
    branch_number: 3,
    name: 'Branch 3 – Rashi Circle, Katargam',
    address: '112, Ramnagar Society, Rashi Circle, Katargam, Surat, Gujarat, India.',
    city: 'Surat, Gujarat, India',
    phone: '+91 98247 29068',
    whatsapp_url: 'https://wa.me/919824729068',
    maps_url:
      'https://www.google.com/maps/search/?api=1&query=112+Ramnagar+Society+Rashi+Circle+Katargam+Surat+Gujarat+India',
    is_active: true,
  },
];

export const TARGET_PERCENTAGE_OPTIONS = [
  '60%',
  '65%',
  '70%',
  '75%',
  '80%',
  '85%',
  '90%',
  '95%',
  '99%',
  'Custom',
] as const;

export const TEST_TYPES = [
  'Weekly Test',
  'Chapter Test',
  'Monthly Test',
  'Preliminary Exam',
  'Mock Board Exam',
] as const;
