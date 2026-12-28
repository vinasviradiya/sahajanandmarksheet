import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, MessageCircle } from 'lucide-react';
import { AcademyLogo } from './AcademyLogo';
import { ACADEMY_BRAND, OFFICIAL_BRANCHES } from '../../lib/constants';
import type { Branch } from '../../types/database';

interface FooterProps {
  branches?: Branch[];
}

export const Footer: React.FC<FooterProps> = ({ branches = OFFICIAL_BRANCHES }) => {
  return (
    <footer className="border-t border-slate-200 bg-academy-navy text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-4">
            <AcademyLogo darkText={false} />
            <p className="text-sm text-slate-300 leading-relaxed">
              Empowering GSEB Standard 10 students across Katargam, Surat with structured target
              marksheets, daily study discipline, and smart board exam preparation for 2027.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={ACADEMY_BRAND.phoneHref}
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-3.5 py-2 text-sm font-semibold text-white hover:bg-white/20"
              >
                <Phone className="h-4 w-4 text-emerald-400" />
                {ACADEMY_BRAND.phoneDisplay}
              </a>
              <a
                href={ACADEMY_BRAND.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-academy-green px-3.5 py-2 text-sm font-semibold text-white hover:bg-academy-emerald"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Support
              </a>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-emerald-300">
              Quick Navigation
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-emerald-300 transition">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-emerald-300 transition">
                  Student Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-emerald-300 transition">
                  Student Registration
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-emerald-300 transition">
                  About Academy
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-emerald-300 transition">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-5 space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-emerald-300">
              Official Katargam, Surat Branches
            </h4>
            <div className="space-y-3">
              {branches.map((branch) => (
                <div
                  key={branch.id}
                  className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs leading-relaxed"
                >
                  <p className="font-bold text-white">{branch.name}</p>
                  <p className="mt-0.5 flex items-start gap-1.5 text-slate-300">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span>{branch.address}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>{ACADEMY_BRAND.copyright}</p>
          <p className="text-emerald-300 font-medium">
            {ACADEMY_BRAND.platformTitle}
          </p>
        </div>
      </div>
    </footer>
  );
};
