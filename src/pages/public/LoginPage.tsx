import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, Loader2, Lock, Mail, AlertCircle } from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { AcademyLogo } from '../../components/common/AcademyLogo';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const res = await signIn(email.trim(), password);
    if (res.error) {
      setError(res.error);
      setSubmitting(false);
      return;
    }

    // Determine role to redirect cleanly
    if (supabase) {
      const { data: userData } = await supabase.auth.getUser();
      if (userData.user) {
        const { data: prof } = await supabase
          .from('profiles')
          .select('role:roles(name)')
          .eq('id', userData.user.id)
          .single();
        const roleName = (prof as unknown as { role?: { name?: string } })?.role?.name;
        if (roleName === 'admin') {
          navigate('/admin', { replace: true });
          return;
        }
        if (roleName === 'teacher') {
          navigate('/teacher', { replace: true });
          return;
        }
      }
    }

    navigate('/student', { replace: true });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md card-surface p-6 sm:p-8">
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <AcademyLogo showText={false} imgClassName="h-14 w-auto object-contain" />
            </div>
            <h1 className="text-2xl font-extrabold text-academy-navy">Portal Login</h1>
            <p className="text-sm text-slate-600">
              Sign in as Student, Teacher, or Admin to access Sahajanand Academy Goal Planner 2027.
            </p>
          </div>

          {error && (
            <div className="mt-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@sahajanandacademy.in"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogIn className="h-4 w-4" />
              )}
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            New Standard 10 student?{' '}
            <Link to="/register" className="font-bold text-academy-green hover:underline">
              Register Here
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
};
