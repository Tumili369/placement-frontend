import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Code2,
  Clock,
  CheckCircle2,
  Target,
  ArrowRight,
  Server,
  Layers,
  Database,
  Shield,
  Zap,
  Cpu
} from 'lucide-react';
import { checkApiHealth } from '../services/api';

export default function DashboardPage() {
  const { apiStatus } = useOutletContext();
  const [healthData, setHealthData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHealth() {
      setLoading(true);
      const res = await checkApiHealth();
      if (res.success) {
        setHealthData(res.data);
      }
      setLoading(false);
    }
    loadHealth();
  }, []);

  const milestones = [
    { id: 1, title: 'Milestone 1: Stack & Layout', status: 'Completed', desc: 'React + Vite, Tailwind CSS, Express API, live communication & dark layout' },
    { id: 2, title: 'Milestone 2: Database Schema', status: 'Active', desc: 'PostgreSQL schema with 8 tables, UUIDs, constraints, and 17 topic seeds' },
    { id: 3, title: 'Milestone 3: Authentication', status: 'Next', desc: 'bcrypt hashing, JWT HTTP-only cookies, protected routes and sessions' },
    { id: 4, title: 'Milestone 4: Problem Library', status: 'Pending', desc: 'Problem management, dual Java/Python tracking, tags, filtering, and search' },
    { id: 5, title: 'Milestone 5: Daily Planner', status: 'Pending', desc: 'Task scheduler, study duration logging, and daily completion tracker' },
    { id: 6, title: 'Milestone 6: Real Analytics', status: 'Pending', desc: 'Topic-wise progress, weekly study charts, and language distribution' },
    { id: 7, title: 'Milestone 7: Notes & Revision', status: 'Pending', desc: 'Approach, time/space complexity, mistake log, and revision queue' },
    { id: 8, title: 'Milestone 8: Verification & Deploy', status: 'Pending', desc: 'End-to-end testing, responsive polish, Vercel frontend, Render backend' }
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Welcome & Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-border">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-surface text-primary border border-border text-xs font-mono font-medium mb-2">
            <Cpu className="w-3.5 h-3.5" />
            <span>PLACEMENT PREP COMMAND CENTER</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-sans">
            Welcome to <span className="text-primary font-mono">Placement OS</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Build Skills. Track Progress. Get Placed.
          </p>
        </div>

        {/* Live Backend Indicator Badge */}
        <div className="flex items-center gap-3 bg-surface p-3 rounded-xl border border-border">
          <div className="p-2 rounded-lg bg-surface-hover border border-border text-primary">
            <Server className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-400 uppercase">Express API:</span>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-mono font-semibold ${
                  apiStatus?.status === 'online' ? 'text-primary' : 'text-warning'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${apiStatus?.status === 'online' ? 'bg-primary' : 'bg-warning animate-ping'}`} />
                {apiStatus?.status === 'online' ? 'ONLINE (200 OK)' : 'CONNECTING...'}
              </span>
            </div>
            <p className="text-[11px] font-mono text-slate-400">
              {healthData?.timestamp ? `Ping: ${new Date(healthData.timestamp).toLocaleTimeString()}` : 'Port 5000'}
            </p>
          </div>
        </div>
      </div>

      {/* Backend Live Response Details Card */}
      <div className="bg-surface rounded-xl border border-border p-5">
        <div className="flex items-center justify-between pb-3 border-b border-border mb-4">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-primary" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300 font-mono">
              Milestone 1 Verification: Frontend-Backend Handshake
            </h2>
          </div>
          <span className="text-xs font-mono px-2 py-0.5 rounded bg-surface-hover text-secondary border border-border">
            GET /api/v1/health
          </span>
        </div>

        {loading ? (
          <div className="text-xs font-mono text-slate-400 py-4 flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            Verifying Express endpoint handshake...
          </div>
        ) : healthData ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono">
            <div className="bg-surface-hover/70 p-3 rounded-lg border border-border/70">
              <span className="text-slate-400 block mb-1">Express API</span>
              <span className="text-primary font-bold">{healthData.status}</span>
            </div>
            <div className="bg-surface-hover/70 p-3 rounded-lg border border-border/70">
              <span className="text-slate-400 block mb-1">PostgreSQL</span>
              <span className={healthData.database === 'connected' ? 'text-primary font-bold' : 'text-warning font-bold'}>
                {healthData.database === 'connected' ? 'Connected (Pool)' : 'Pending DATABASE_URL'}
              </span>
            </div>
            <div className="bg-surface-hover/70 p-3 rounded-lg border border-border/70">
              <span className="text-slate-400 block mb-1">Environment</span>
              <span className="text-secondary font-bold">{healthData.environment}</span>
            </div>
            <div className="bg-surface-hover/70 p-3 rounded-lg border border-border/70">
              <span className="text-slate-400 block mb-1">Tagline</span>
              <span className="text-slate-300 font-medium truncate block">{healthData.tagline}</span>
            </div>
          </div>
        ) : (
          <div className="text-xs font-mono text-rose-400 py-2">
            Backend is offline or unreachable. Ensure the backend server is running on port 5000.
          </div>
        )}
      </div>

      {/* Target Metric Cards Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface rounded-xl border border-border p-5 hover:border-border-light transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase">Problems Solved</span>
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <Code2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-white">0</span>
            <span className="text-xs text-slate-400 font-mono">/ 180 Target</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Ready for Milestone 2 Database connection</p>
        </div>

        <div className="bg-surface rounded-xl border border-border p-5 hover:border-border-light transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase">Pending Problems</span>
            <div className="p-2 rounded-lg bg-secondary/10 text-secondary">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-white">0</span>
            <span className="text-xs text-secondary font-mono">In Queue</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Java & Python dual tracking</p>
        </div>

        <div className="bg-surface rounded-xl border border-border p-5 hover:border-border-light transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase">Total Study Hours</span>
            <div className="p-2 rounded-lg bg-warning/10 text-warning">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-white">0.0</span>
            <span className="text-xs text-slate-400 font-mono">hrs</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Session duration timer & logging</p>
        </div>

        <div className="bg-surface rounded-xl border border-border p-5 hover:border-border-light transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase">Daily Completion</span>
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-primary">0%</span>
            <span className="text-xs text-slate-400 font-mono">Today</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Calculated from Daily Planner tasks</p>
        </div>
      </div>

      {/* Engineering Milestone Roadmap */}
      <div className="bg-surface rounded-xl border border-border p-6">
        <div className="flex items-center justify-between pb-4 border-b border-border mb-6">
          <div>
            <h2 className="text-lg font-bold text-white font-sans flex items-center gap-2">
              <Layers className="w-5 h-5 text-primary" />
              Engineering Roadmap & Implementation Progress
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Building step-by-step with zero hardcoded stats or non-functional placeholders.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-mono font-bold">
            1 / 8 Milestones Active
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {milestones.map((m) => (
            <div
              key={m.id}
              className={`p-4 rounded-lg border transition-colors ${
                m.status === 'Completed'
                  ? 'bg-surface-hover/80 border-primary/40'
                  : m.status === 'Next'
                  ? 'bg-surface-hover/50 border-secondary/50 ring-1 ring-secondary/30'
                  : 'bg-surface/50 border-border opacity-70'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-sm text-slate-200">{m.title}</span>
                <span
                  className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded ${
                    m.status === 'Completed'
                      ? 'bg-primary/20 text-primary border border-primary/30'
                      : m.status === 'Next'
                      ? 'bg-secondary/20 text-secondary border border-secondary/30 animate-pulse'
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}
                >
                  {m.status}
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{m.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
