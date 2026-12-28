import React, { useEffect, useState } from 'react';
import { MapPin, Phone, MessageCircle, Navigation, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { fetchPublicReferenceData, submitContactMessage } from '../../lib/dataService';
import { ACADEMY_BRAND, OFFICIAL_BRANCHES } from '../../lib/constants';
import type { Branch } from '../../types/database';

export const ContactPage: React.FC = () => {
  const [branches, setBranches] = useState<Branch[]>(OFFICIAL_BRANCHES);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [branchName, setBranchName] = useState(OFFICIAL_BRANCHES[0].name);
  const [subject, setSubject] = useState('Standard 10 Board Batch 2027 Inquiry');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPublicReferenceData().then((res) => {
      setBranches(res.branches);
      if (res.branches.length > 0) setBranchName(res.branches[0].name);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSending(true);
    try {
      await submitContactMessage({
        name,
        email,
        mobile_number: mobile,
        class_name: 'Standard 10',
        branch_name: branchName,
        subject,
        message,
      });
      setSent(true);
      setName('');
      setEmail('');
      setMobile('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message right now.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
     <Navbar />

      <section className="bg-academy-navy py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h1 className="text-3xl font-extrabold sm:text-4xl">Contact Sahajanand Academy</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-200 sm:text-base">
            Connect with any of our three Katargam, Surat branches for Standard 10 admissions,
            parent consultations, or portal assistance.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={ACADEMY_BRAND.phoneHref} className="btn-green">
              <Phone className="h-4 w-4" />
              Call {ACADEMY_BRAND.phoneDisplay}
            </a>
            <a
              href={ACADEMY_BRAND.whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
            >
              <MessageCircle className="h-4 w-4 text-emerald-300" />
              WhatsApp Us
            </a>
          </div>
        </div>
      </section>

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 space-y-12">
        {/* Three Separate Branch Cards */}
        <div>
          <h2 className="text-2xl font-extrabold text-academy-navy">Our Official Branches</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {branches.map((branch) => (
              <div
                key={branch.id}
                className="card-surface p-6 flex flex-col justify-between transition hover:shadow-soft"
              >
                <div className="space-y-3">
                  <span className="inline-flex rounded-full bg-navy-50 px-3 py-1 text-xs font-bold text-academy-navy">
                    BRANCH {branch.branch_number}
                  </span>
                  <h3 className="text-lg font-extrabold text-academy-navy">{branch.name}</h3>
                  <p className="flex items-start gap-2 text-sm text-slate-600 leading-relaxed">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-academy-green" />
                    <span>{branch.address}</span>
                  </p>
                  <p className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                    <Phone className="h-4 w-4 text-academy-navy" />
                    <a href={`tel:${branch.phone.replace(/\s+/g, '')}`} className="hover:underline">
                      {branch.phone}
                    </a>
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-2.5 pt-4 border-t border-slate-100">
                  <a
                    href={branch.maps_url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary flex-1 text-xs"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    Google Maps Directions
                  </a>
                  <a
                    href={branch.whatsapp_url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-green text-xs"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Contact Inquiry Form */}
        <div className="card-surface p-6 sm:p-8 max-w-3xl">
          <h2 className="text-xl font-extrabold text-academy-navy">Send an Inquiry</h2>
          <p className="mt-1 text-sm text-slate-600">
            Have a question about GSEB Standard 10 2027 batches? Send us a message below.
          </p>

          {sent && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
              <CheckCircle2 className="h-4 w-4 text-academy-green" />
              Thank you! Your inquiry has been recorded for our branch coordinator.
            </div>
          )}

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              <AlertCircle className="h-4 w-4" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field"
                placeholder="Parent or Student Name"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="name@example.com"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                Mobile Number
              </label>
              <input
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="input-field"
                placeholder="+91 98XXXXXXXX"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                Preferred Branch
              </label>
              <select
                value={branchName}
                onChange={(e) => setBranchName(e.target.value)}
                className="input-field"
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                Subject *
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="input-field"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                Message *
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="input-field"
                placeholder="How can Sahajanand Academy help you?"
              />
            </div>
            <div className="sm:col-span-2">
              <button type="submit" disabled={sending} className="btn-primary">
                <Send className="h-4 w-4" />
                {sending ? 'Sending...' : 'Submit Inquiry'}
              </button>
            </div>
          </form>
        </div>
      </main>

      <Footer branches={branches} />
    </div>
  );
};
