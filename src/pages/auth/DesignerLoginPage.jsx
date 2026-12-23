import { BackToHome } from './BackToHome';
import { PasswordInput } from '../../components/common/PasswordInput';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { XipiniLogo } from '../../components/common/AssameseMotifs';
import toast from 'react-hot-toast';

export function DesignerLoginPage() {
  const { loginDesigner, busy } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const res = await loginDesigner(email, password);
    if (res.ok) {
      navigate('/designer/dashboard');
    } else {
      setErrorMsg(res.error);
      toast.error(res.error);
    }
  };

  return (
    <div className="min-h-screen bg-beige/60 flex items-center justify-center p-6">
      <div className="w-full max-w-4xl bg-white border border-champagne shadow-luxury grid md:grid-cols-12 overflow-hidden">
        <div className="md:col-span-5 bg-burgundy text-ivory p-8 flex flex-col justify-between">
          <Link to="/"><XipiniLogo dark /></Link>
          <div className="space-y-3 my-8">
            <p className="text-[11px] uppercase tracking-[0.26em] text-gold">Designer Atelier Portal</p>
            <h2 className="font-display text-3xl">Share Your Loom with the World</h2>
            <p className="text-xs text-champagne leading-relaxed">
              Upload new Mekhela Sador creations, track curator approvals, manage production stages, and withdraw payouts.
            </p>
          </div>
          <Link to="/designer/register" className="text-xs text-gold underline">
            New designer? Apply to join xipini →
          </Link>
        </div>

        <div className="md:col-span-7 p-8 space-y-5">
          <BackToHome />
          <div>
            <h1 className="font-display text-2xl text-burgundy">Designer Sign In</h1>
            <p className="text-xs text-muted mt-1">
              Sign in with your registered atelier email.
            </p>
          </div>

          {errorMsg && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 px-3.5 py-2.5 text-xs">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider font-medium mb-1">
                Atelier Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your atelier email"
                className="w-full border border-champagne px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-xs uppercase tracking-wider font-medium mb-1">Password</label>
              <PasswordInput id="password" value={password} onChange={e => setPassword(e.target.value)} />
            </div>
            <button
              type="submit" disabled={busy}
              className="w-full py-3.5 bg-burgundy text-ivory text-xs uppercase tracking-[0.2em] hover:bg-gold hover:text-charcoal transition-colors"
            >
              Enter Designer Studio
            </button>
          </form>

          <div className="text-xs text-muted flex flex-wrap justify-between gap-2 pt-2 border-t border-champagne">
            <Link to="/designer/register" className="text-burgundy font-medium underline">
              Apply as New Designer
            </Link>
            <div className="flex gap-4">
              <Link to="/login" className="hover:text-burgundy">Customer Login</Link>
              <Link to="/admin/login" className="hover:text-burgundy">Admin Login</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
