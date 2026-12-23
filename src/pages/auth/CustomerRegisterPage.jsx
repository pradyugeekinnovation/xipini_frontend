import { BackToHome } from './BackToHome';
import { PasswordInput } from '../../components/common/PasswordInput';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { XipiniLogo } from '../../components/common/AssameseMotifs';
import toast from 'react-hot-toast';

export function CustomerRegisterPage() {
  const { registerCustomer, busy } = useAuth();
  const navigate = useNavigate();
  const [done, setDone] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    agree: true,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) {
      setErrorMsg('Please fill in your full name, email, and phone number.');
      return;
    }
    if (form.password.length < 8) {
      setErrorMsg('Password must be at least 8 characters.');
      toast.error('Password must be at least 8 characters');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setErrorMsg('Passwords do not match.');
      toast.error('Passwords do not match');
      return;
    }
    if (!form.agree) {
      setErrorMsg('Please accept the Terms & Privacy Policy.');
      toast.error('Please accept the Terms & Privacy Policy');
      return;
    }

    const res = await registerCustomer(form);
    if (!res.ok) {
      setErrorMsg(res.error);
      toast.error(res.error);
      return;
    }
    setDone(true);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-ivory">
      <div className="hidden lg:block relative overflow-hidden bg-burgundy">
        <img
          src="/images/pat-ivory-crimson.jpg"
          alt="xipini Registration"
          className="w-full h-full object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1D0B12]/95 via-[#1D0B12]/45 to-[#1D0B12]/30 p-12 flex flex-col justify-between text-ivory">
          <Link to="/"><XipiniLogo dark /></Link>
          <div className="max-w-md space-y-2">
            <p className="text-xs uppercase tracking-[0.26em] text-gold">Join the Patron Circle</p>
            <h2 className="font-display text-3xl">Bespoke Assamese Luxury Awaits</h2>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12">
        {done ? (
          <div className="max-w-md text-center space-y-4 border border-gold bg-white p-8 shadow-luxury">
            <BackToHome />
            <CheckCircle2 className="w-12 h-12 text-emerald-800 mx-auto" />
            <h2 className="font-display text-2xl text-burgundy">Account Created</h2>
            <p className="text-sm text-secondary">
              Welcome to xipini, <strong>{form.name}</strong> ({form.email}). Your patron account is
              active and signed in.
            </p>
            <button
              type="button"
              onClick={() => navigate('/account/dashboard')}
              className="w-full py-3 bg-burgundy text-ivory text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors"
            >
              Go to My Dashboard
            </button>
          </div>
        ) : (
          <div className="w-full max-w-md space-y-6">
            <BackToHome />
            <div className="lg:hidden"><Link to="/"><XipiniLogo /></Link></div>
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-gold-dark font-semibold">
                Create Account
              </p>
              <h1 className="font-display text-3xl text-burgundy mt-1">Become a Patron</h1>
            </div>

            {errorMsg && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 px-3.5 py-2.5 text-xs">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border border-champagne bg-white px-3.5 py-2.5 text-sm"
              />
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="email"
                  required
                  placeholder="Email Address"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full border border-champagne bg-white px-3.5 py-2.5 text-sm"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone (+91...)"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full border border-champagne bg-white px-3.5 py-2.5 text-sm"
                />
              </div>
              <PasswordInput
                autoComplete="new-password"
                placeholder="Password (min 8 characters)"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
              />
              <PasswordInput
                name="confirmPassword"
                autoComplete="new-password"
                placeholder="Confirm password"
                value={form.confirmPassword}
                onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
              />
              <label className="flex items-center gap-2 text-xs text-secondary">
                <input
                  type="checkbox"
                  checked={form.agree}
                  onChange={(e) => setForm({ ...form, agree: e.target.checked })}
                  className="accent-burgundy"
                />
                <span>I agree to the xipini Terms of Service and Privacy Policy</span>
              </label>
              <button
                type="submit" disabled={busy}
                className="w-full py-3.5 bg-burgundy text-ivory text-xs uppercase tracking-[0.2em] hover:bg-gold hover:text-charcoal transition-colors"
              >
                Create Account
              </button>
            </form>

            <p className="text-center text-sm text-secondary">
              Already registered?{' '}
              <Link to="/login" className="text-burgundy font-medium underline">
                Sign In
              </Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
