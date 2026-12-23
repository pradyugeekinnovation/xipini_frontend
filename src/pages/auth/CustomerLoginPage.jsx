import { BackToHome } from './BackToHome';
import { PasswordInput } from '../../components/common/PasswordInput';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { XipiniLogo } from '../../components/common/AssameseMotifs';
import toast from 'react-hot-toast';

export function CustomerLoginPage() {
  const { loginCustomer, busy } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const res = await loginCustomer(email, password);
    if (res.ok) {
      navigate('/account/dashboard');
    } else {
      setErrorMsg(res.error);
      toast.error(res.error);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-ivory">
      <div className="hidden lg:block relative overflow-hidden bg-burgundy">
        <img
          src="/images/hero-mekhela.jpg"
          alt="xipini Patron Editorial"
          className="w-full h-full object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1D0B12]/95 via-[#1D0B12]/45 to-[#1D0B12]/30 p-12 flex flex-col justify-between text-ivory">
          <Link to="/"><XipiniLogo dark /></Link>
          <div className="max-w-md space-y-2">
            <p className="text-xs uppercase tracking-[0.26em] text-gold">Patron Sanctuary</p>
            <h2 className="font-display text-3xl">Weaving Tradition. Wearing Elegance.</h2>
            <p className="font-editorial text-lg text-champagne">
              Track your handloom orders, saved custom weaves, and bridal consultations.
            </p>
          </div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-center p-6 sm:p-12"
      >
        <div className="w-full max-w-md space-y-6">
          <BackToHome />
          <div className="lg:hidden"><Link to="/"><XipiniLogo /></Link></div>
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-gold-dark font-semibold">
              Patron Sign In
            </p>
            <h1 className="font-display text-3xl text-burgundy mt-1">Welcome Back</h1>
            <p className="text-sm text-muted mt-1">Sign in to your xipini customer account.</p>
          </div>

          {errorMsg && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 px-3.5 py-2.5 text-xs">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider font-medium text-charcoal mb-1.5">
                Email or Phone
              </label>
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email or phone number"
                className="w-full border border-champagne bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-burgundy"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-xs uppercase tracking-wider font-medium text-charcoal mb-1.5">Password</label>
              <PasswordInput id="password" value={password} onChange={e => setPassword(e.target.value)} />
            </div>



            <button
              type="submit" disabled={busy}
              className="w-full py-3.5 bg-burgundy text-ivory text-xs uppercase tracking-[0.2em] hover:bg-gold hover:text-charcoal transition-colors"
            >
              Sign In
            </button>
          </form>

          <div className="text-center text-sm space-y-2 pt-2 border-t border-champagne">
            <p className="text-secondary">
              New to xipini?{' '}
              <Link to="/register" className="text-burgundy font-medium underline">
                Create Patron Account
              </Link>
            </p>
            <p className="text-xs text-muted">
              Are you a designer?{' '}
              <Link to="/designer/login" className="text-burgundy underline">
                Designer Login
              </Link>
              {' · '}
              <Link to="/designer/register" className="text-burgundy underline">
                Apply as Designer
              </Link>
            </p>
          </div>
        </div>
      </motion.div>


    </div>
  );
}
