import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useStore } from './StoreContext';

import { request, restore } from '../utils/session';

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const { syncAccount } = useStore();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const version = useRef(0);

  function accept(next) {
    syncAccount(next);
    setUser(next);
  }

  useEffect(() => {
    try {
      localStorage.removeItem('xipini_auth_user_v1');
      localStorage.removeItem('xipini_auth_user_v2');
    } catch { /* Storage may be disabled. */ }
    let mounted = true;
    async function check() {
      const current = version.current;
      const result = await restore();
      if (!mounted || current !== version.current) return;
      if (result.ok || result.status === 401) accept(result.user || null);
      setLoading(false);
    }
    check();
    const interval = setInterval(check, 10 * 60 * 1000);
    window.addEventListener('session-changed', check);
    window.addEventListener('focus', check);
    return () => {
      mounted = false;
      clearInterval(interval);
      window.removeEventListener('session-changed', check);
      window.removeEventListener('focus', check);
    };
  }, []);

  async function submit(path, body) {
    setBusy(true);
    version.current++;
    try {
      let result = await request(path, body);
      if (path === '/password' && result.status === 401) {
        const restored = await restore();
        if (restored.ok && restored.user.id === user?.id) result = await request(path, body);
        else if (restored.status === 401) accept(null);
      }
      if (result.ok) accept(result.user || null);
      return result;
    } finally {
      version.current++;
      setBusy(false);
      setLoading(false);
    }
  }

  function login(role, identifier, password) {
    const contact = role === 'customer' && !identifier.includes('@') ? { phone: identifier } : { email: identifier };
    return submit('/login', { ...contact, password, role });
  }

  async function registerDesigner({ confirmPassword, agree, portfolioImages, ...fields }, files) {
    const data = new FormData();
    data.append('role', 'designer');
    for (const [key, value] of Object.entries(fields)) data.append(key, value);
    for (const [key, file] of Object.entries(files)) data.append(key, file);
    try {
      for (const src of portfolioImages) {
        if (src.startsWith('blob:')) data.append('portfolio', await (await fetch(src)).blob());
        else data.append('portfolioImages[]', src);
      }
    } catch {
      return { ok: false, error: 'Please select your portfolio images again.' };
    }
    return submit('/register', data);
  }

  async function logout() {
    const result = await submit('/logout', {});
    if (!result.ok) toast.error(result.error);
    return result.ok;
  }

  return (
    <AuthContext.Provider value={{
      user, loading, busy, logout, registerDesigner,
      loginAdmin: (id, password) => login('admin', id, password),
      loginCustomer: (id, password) => login('customer', id, password),
      loginDesigner: (id, password) => login('designer', id, password),
      registerCustomer: ({ name, email, phone, password }) =>
        submit('/register', { role: 'customer', name, email, phone, password }),
      changePassword: (current, password) => submit('/password', { current, password }),
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
