import { BackToHome } from './BackToHome';
import { PasswordInput } from '../../components/common/PasswordInput';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { XipiniLogo } from '../../components/common/AssameseMotifs';
import toast from 'react-hot-toast';

export function AdminLoginPage() {
  const { loginAdmin, busy } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const res = await loginAdmin(email, password);
    if (res.ok) {
      navigate('/admin/dashboard');
    } else {
      setErrorMsg(res.error);
      toast.error(res.error);
    }
  };

  return (
    <div className="min-h-screen bg-[#1B0B10] flex items-center justify-center p-6 text-ivory">
      <div className="w-full max-w-md bg-ivory text-charcoal border border-gold/50 p-8 shadow-2xl space-y-6">
        <BackToHome />
        <div className="flex items-center justify-between">
          <Link to="/"><XipiniLogo /></Link>
          <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest bg-burgundy text-gold px-2.5 py-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Operations
          </span>
        </div>

        <div>
          <h1 className="font-display text-2xl text-burgundy">Admin Command Login</h1>
          <p className="text-xs text-muted mt-1">
            Curate designers, approve weaves, manage orders & homepage CMS.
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
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your admin email"
              className="w-full border border-champagne px-3.5 py-2.5 text-sm bg-white"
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
            Access Operations Panel
          </button>
        </form>

        <div className="text-xs text-muted flex justify-between pt-2 border-t border-champagne">
          <Link to="/designer/login" className="hover:text-burgundy">Designer Login</Link>
        </div>
      </div>
    </div>
  );
}
