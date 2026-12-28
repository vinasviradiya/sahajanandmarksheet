import React, { useEffect, useState } from 'react';
import { Download, Printer, Sparkles } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { AcademyLogo } from '../../components/common/AcademyLogo';
import { OFFICIAL_BRANCHES } from '../../lib/constants';

type Subject = { name: string; maxMarks: number; standard: string };

type GeneratedEntry = {
  name: string;
  standard: string;
  contact: string;
  schoolName: string;
  tuitionName: string;
  city: string;
  area: string;
  targetPercentage: number;
  totalMaxMarks: number;
  totalTargetMarks: number;
  items: Array<{ subject: string; maxMarks: number; targetMarks: number }>;
};

export const RegisterPage: React.FC = () => {
  const [standards, setStandards] = useState<string[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [standard, setStandard] = useState('10');
  const [fullName, setFullName] = useState('');
  const [contact, setContact] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [tuitionName, setTuitionName] = useState('');
  const [city, setCity] = useState('');
  const [area, setArea] = useState('');
  const [targetPercentage, setTargetPercentage] = useState('85');
  const [generated, setGenerated] = useState<GeneratedEntry | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const studySchedule = React.useMemo(() => {
    if (!generated) return [];

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const subjectsForSchedule = generated.items.map((item) => item.subject);

    return Array.from({ length: 65 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() + index);
      const phase = index < 20 ? 'Concept + Basics' : index < 45 ? 'Practice' : index < 55 ? 'Revision' : 'Mock Test';
      return {
        day: index + 1,
        date: date.toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        subject: subjectsForSchedule[index % subjectsForSchedule.length] || 'Revision',
        phase,
        dailyAction:
          phase === 'Mock Test'
            ? 'Full/half test, analysis & mistake correction'
            : phase === 'Revision'
              ? 'Quick notes, weak topics & 50 practice questions'
              : phase === 'Practice'
                ? 'Examples, exercise questions & timed drill'
                : 'Read concept, make notes & solve basics',
      };
    });
  }, [generated]);

  const downloadTimetablePdf = () => {
    if (!generated) return;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    doc.setFontSize(16);
    doc.text('Sahajanand Academy - 65 Day Study Plan', 105, 14, { align: 'center' });
    doc.setFontSize(10);
    doc.text(`Name: ${generated.name} | Standard ${generated.standard} | Goal: ${generated.targetPercentage}%`, 14, 22);
    doc.text('Exam: 2 March 2027 | Daily subject plan to achieve target', 14, 28);
    autoTable(doc, {
      startY: 34,
      head: [['Day', 'Date', 'Subject', 'Phase', 'Daily Action']],
      body: studySchedule.map((item) => [item.day, item.date, item.subject, item.phase, item.dailyAction]),
      styles: { fontSize: 7, cellPadding: 1.2, overflow: 'linebreak' },
      headStyles: { fillColor: [37, 99, 235] },
      alternateRowStyles: { fillColor: [239, 246, 255] },
      margin: { left: 8, right: 8 },
    });
    doc.save(`65-Day-Study-Plan-Std-${generated.standard}-${generated.name}.pdf`);
  };

  useEffect(() => {
    fetch('/api/standards')
      .then((response) => response.json())
      .then(setStandards)
      .catch(() => setError('MongoDB API not reachable. Start the API server.'));
  }, []);

  useEffect(() => {
    setSubjects([]);
    setGenerated(null);
    if (!standard) return;
    fetch(`/api/subjects?standard=${encodeURIComponent(standard)}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Failed to load subjects.');
        setSubjects(data);
      })
      .catch((reason) => setError(reason instanceof Error ? reason.message : 'Failed to load subjects.'));
  }, [standard]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/student-entry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fullName,
          standard,
          contact,
          schoolName,
          tuitionName,
          city,
          area,
          targetPercentage,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to generate marksheet.');
      setGenerated(data);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Failed to generate marksheet.');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStandard('10');
    setFullName('');
    setContact('');
    setSchoolName('');
    setTuitionName('');
    setCity('');
    setArea('');
    setTargetPercentage('85');
    setSubjects([]);
    setGenerated(null);
  };

  return (
    <div className="marksheet-page min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
        <div className="card-surface p-6 sm:p-8">
          <div className="flex flex-col items-center text-center">
            <AcademyLogo showText={false} imgClassName="h-20 w-auto object-contain" />
            <h1 className="mt-3 text-2xl font-extrabold text-academy-navy">Student Goal Marksheet</h1>
          </div>

          {error && <p className="mt-5 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

          <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold uppercase text-slate-600">Standard *</label>
              <select required value={standard} onChange={(event) => setStandard(event.target.value)} className="input-field">
                {standards.map((item) => (
                  <option key={item} value={item}>
                    {item === '12' ? 'Standard 12 - Commerce' : `Standard ${item}`}
                  </option>
                ))}
              </select>
            </div>

            {standard && (
              <div className="sm:col-span-2 rounded-xl border border-slate-200 p-4">
                <p className="text-xs font-bold uppercase text-academy-green">
                  {standard === '12' ? 'Standard 12 Commerce Subjects' : `Standard ${standard} Subjects`}
                </p>
                {subjects.length === 0 ? (
                  <p className="mt-2 text-sm text-slate-500">Subjects loading...</p>
                ) : (
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {subjects.map((subject) => (
                      <div key={subject.name} className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
                        {subject.name} <span className="float-right font-bold">{subject.maxMarks}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {standard && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase text-slate-600">Student Name *</label>
                  <input required value={fullName} onChange={(event) => setFullName(event.target.value)} className="input-field" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase text-slate-600">Contact Number *</label>
                  <input required value={contact} onChange={(event) => setContact(event.target.value)} className="input-field" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase text-slate-600">School Name *</label>
                  <input required value={schoolName} onChange={(event) => setSchoolName(event.target.value)} className="input-field" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase text-slate-600">Tuition Classes Name *</label>
                  <input required value={tuitionName} onChange={(event) => setTuitionName(event.target.value)} className="input-field" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase text-slate-600">City *</label>
                  <input required value={city} onChange={(event) => setCity(event.target.value)} className="input-field" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase text-slate-600">Area *</label>
                  <input required value={area} onChange={(event) => setArea(event.target.value)} className="input-field" />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-bold uppercase text-slate-600">Goal Percentage *</label>
                  <input type="number" min="1" max="100" required value={targetPercentage} onChange={(event) => setTargetPercentage(event.target.value)} className="input-field" />
                </div>
                <button type="submit" disabled={loading} className="btn-green w-full py-3 sm:col-span-2 no-print">
                  <Sparkles className="h-4 w-4" />
                  {loading ? 'Generating...' : 'Generate & Save Goal Marksheet'}
                </button>
              </>
            )}
          </form>

          {generated && (
            <section className="print-container mt-8 rounded-2xl border-2 border-academy-navy p-6">
              <div className="flex items-center justify-between gap-4 border-b pb-4">
                <AcademyLogo imgClassName="h-16 w-auto object-contain" />
                <p className="text-right text-xs font-bold uppercase text-academy-green">
                  Goal Marksheet - {generated.standard === '12' ? 'Std 12 Commerce' : `Std ${generated.standard}`}
                </p>
              </div>
              <div className="mt-5 grid gap-2 text-sm sm:grid-cols-3">
                <p><b>Name:</b> {generated.name}</p>
                <p><b>Contact:</b> {generated.contact}</p>
                <p><b>Goal:</b> {generated.targetPercentage}%</p>
                <p><b>School:</b> {generated.schoolName}</p>
                <p><b>Tuition Classes:</b> {generated.tuitionName}</p>
                <p><b>City:</b> {generated.city}</p>
                <p className="sm:col-span-3"><b>Area:</b> {generated.area}</p>
              </div>
              <div className="mt-5 overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead><tr className="bg-navy-50 text-academy-navy"><th className="border p-2 text-left">Subject</th><th className="border p-2">Max Marks</th><th className="border p-2">Goal Marks</th></tr></thead>
                  <tbody>{generated.items.map((item) => <tr key={item.subject}><td className="border p-2">{item.subject}</td><td className="border p-2 text-center">{item.maxMarks}</td><td className="border p-2 text-center font-bold">{item.targetMarks}</td></tr>)}</tbody>
                  <tfoot><tr className="font-bold"><td className="border p-2">Total</td><td className="border p-2 text-center">{generated.totalMaxMarks}</td><td className="border p-2 text-center">{generated.totalTargetMarks}</td></tr></tfoot>
                </table>
              </div>
              <div className="mt-6 flex gap-3 no-print">
                <button type="button" onClick={() => window.print()} className="btn-primary"><Printer className="h-4 w-4" />Print</button>
                <button type="button" onClick={reset} className="btn-outline">New Entry</button>
              </div>
            </section>
          )}

          {generated && (
            <section className="no-print mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold text-academy-navy">Daily Subject Timetable</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    {studySchedule.length} divas ma daily subject/phase plan: goal target achieve karva mate.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={downloadTimetablePdf} className="btn-outline">
                    <Download className="h-4 w-4" />
                    Download Timetable PDF
                  </button>
                  <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">
                    65-Day Plan
                  </span>
                </div>
              </div>

              <div className="mt-5 max-h-[420px] overflow-auto rounded-xl border border-slate-200">
                <table className="w-full border-collapse text-sm">
                  <thead className="sticky top-0 bg-academy-navy text-white">
                    <tr>
                      <th className="p-3 text-left">Day</th>
                      <th className="p-3 text-left">Date</th>
                      <th className="p-3 text-left">Subject to Study</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studySchedule.map((item, index) => (
                      <tr key={`${item.day}-${item.date}`} className={index % 2 === 0 ? 'bg-orange-50/40' : 'bg-white'}>
                        <td className="border-t p-3 font-bold text-academy-navy">Day {item.day}</td>
                        <td className="border-t p-3 text-slate-700">{item.date}</td>
                        <td className="border-t p-3">
                          <p className="font-bold text-academy-emerald">{item.subject}</p>
                          <p className="text-xs font-semibold text-slate-500">{item.phase}</p>
                          <p className="mt-1 text-xs text-slate-600">{item.dailyAction}</p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer branches={OFFICIAL_BRANCHES} />
    </div>
  );
};
