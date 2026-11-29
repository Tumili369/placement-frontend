import React from 'react';
import { Settings, User, Lock, Sliders, LogOut } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Settings className="w-6 h-6 text-primary" />
            Settings & Preferences
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage your developer profile, daily study targets, default language, and credentials.
          </p>
        </div>
      </div>

      <div className="bg-surface rounded-xl border border-border p-6 max-w-2xl">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-300 font-mono mb-4">
          Profile Settings Overview
        </h3>
        <div className="space-y-4 text-xs font-mono">
          <div className="flex justify-between items-center py-2 border-b border-border">
            <span className="text-slate-400">Default Programming Language:</span>
            <span className="text-primary font-bold">Java (Can be switched to Python)</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-border">
            <span className="text-slate-400">Daily Study Target:</span>
            <span className="text-secondary font-bold">120 Minutes</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-border">
            <span className="text-slate-400">Authentication Mode:</span>
            <span className="text-slate-200">Secure HTTP-Only Cookie</span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-slate-400">Database Engine:</span>
            <span className="text-slate-200">PostgreSQL (Neon / Supabase / Local)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
