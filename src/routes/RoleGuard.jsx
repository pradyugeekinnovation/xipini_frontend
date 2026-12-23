import React, { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export function RoleGuard({ allowedRole, loginPath, children }) {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (user && user.role !== allowedRole) {
      toast.error(
        `Access restricted: You are signed in as a ${user.role}. Redirecting to your workspace.`
      );
    }
  }, [user, allowedRole]);

  if (loading) return <p role="status" className="p-8">Checking your session...</p>;
  if (!user) {
    return <Navigate to={loginPath} replace />;
  }

  if (user.role !== allowedRole) {
    const ownDashboard =
      user.role === 'admin'
        ? '/admin/dashboard'
        : user.role === 'designer'
        ? '/designer/dashboard'
        : '/account/dashboard';
    return <Navigate to={ownDashboard} replace />;
  }

  return children;
}
