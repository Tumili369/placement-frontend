import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Terminal } from 'lucide-react';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center text-slate-400">
        <div className="w-12 h-12 rounded-xl bg-surface border border-border flex items-center justify-center text-primary mb-4 animate-pulse">
          <Terminal className="w-6 h-6 animate-spin" />
        </div>
        <p className="text-xs font-mono tracking-wider uppercase text-slate-500">
          Verifying Security Session...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
