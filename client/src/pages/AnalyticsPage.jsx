import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  PieChart as PieIcon,
  Code2,
  Clock,
  Layers,
  Sparkles,
  Award,
  Zap
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area
} from 'recharts';
import api from '../services/api';

export default function AnalyticsPage() {
  const [overview, setOverview] = useState(null);
  const [weeklyData, setWeeklyData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAnalytics() {
      setLoading(true);
      try {
        const [overviewRes, weeklyRes] = await Promise.all([
          api.get('/analytics/overview'),
          api.get('/analytics/weekly')
        ]);
        if (overviewRes.data) setOverview(overviewRes.data);
        if (weeklyRes.data?.weeklyVelocity) setWeeklyData(weeklyRes.data.weeklyVelocity);
      } catch (err) {
        console.error('Failed to load analytics data:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchAnalytics();
  }, []);

  const stats = overview?.stats || {
    totalProblems: 180,
    totalSolved: 0,
    totalPending: 180,
    javaSolved: 0,
    pythonSolved: 0,
    totalStudyHours: '0.0',
    totalStudyMinutes: 0
  };

  // Difficulty Distribution for Pie Chart
  const difficultyData = [
    { name: 'Easy', value: overview?.difficultyDistribution?.Easy || 0, color: '#36C98F' },
    { name: 'Medium', value: overview?.difficultyDistribution?.Medium || 0, color: '#FBBF24' },
    { name: 'Hard', value: overview?.difficultyDistribution?.Hard || 0, color: '#F43F5E' }
  ];

  // Java vs Python Comparison
  const languageData = [
    { name: 'Java Solved', count: stats.javaSolved, fill: '#F59E0B' },
    { name: 'Python Solved', count: stats.pythonSolved, fill: '#38BDF8' }
  ];

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Header */}
      <div className="pb-4 border-b border-border">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-primary/10 border border-primary/20 text-primary text-xs font-mono font-medium mb-1">
          <Award className="w-3.5 h-3.5" />
          <span>REAL-TIME PERFORMANCE TELEMETRY</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
          <BarChart3 className="w-7 h-7 text-primary" />
          Progress Analytics
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Quantitative tracking of problem-solving velocity, language splits, and conceptual coverage.
        </p>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400 font-mono text-xs flex flex-col items-center gap-2 bg-surface rounded-xl border border-border">
          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span>Crunching relational database analytics...</span>
        </div>
      ) : (
        <>
          {/* Top Key Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-surface rounded-xl border border-border p-5">
              <span className="text-xs font-mono text-slate-400 uppercase">Distinct Problems Solved</span>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-bold font-mono text-primary">{stats.totalSolved}</span>
                <span className="text-xs text-slate-400 font-mono">/ {stats.totalProblems}</span>
              </div>
              <p className="text-[11px] font-mono text-slate-400 mt-2">
                {stats.totalProblems > 0 ? `${Math.round((stats.totalSolved / stats.totalProblems) * 100)}% Complete` : '0%'}
              </p>
            </div>

            <div className="bg-surface rounded-xl border border-border p-5">
              <span className="text-xs font-mono text-slate-400 uppercase">Java Mastery</span>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-bold font-mono text-amber-400">{stats.javaSolved}</span>
                <span className="text-xs text-slate-400 font-mono">Solved</span>
              </div>
              <p className="text-[11px] font-mono text-slate-400 mt-2">Java solutions logged</p>
            </div>

            <div className="bg-surface rounded-xl border border-border p-5">
              <span className="text-xs font-mono text-slate-400 uppercase">Python Mastery</span>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-bold font-mono text-sky-400">{stats.pythonSolved}</span>
                <span className="text-xs text-slate-400 font-mono">Solved</span>
              </div>
              <p className="text-[11px] font-mono text-slate-400 mt-2">Python solutions logged</p>
            </div>

            <div className="bg-surface rounded-xl border border-border p-5">
              <span className="text-xs font-mono text-slate-400 uppercase">Study Hours Logged</span>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-bold font-mono text-white">{stats.totalStudyHours}</span>
                <span className="text-xs text-slate-400 font-mono">Hours</span>
              </div>
              <p className="text-[11px] font-mono text-slate-400 mt-2">{stats.totalStudyMinutes} Focused Mins</p>
            </div>
          </div>

          {/* Charts Row: Difficulty Donut + Java vs Python */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Difficulty Distribution */}
            <div className="lg:col-span-6 bg-surface rounded-xl border border-border p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200 font-mono flex items-center gap-2">
                  <PieIcon className="w-4 h-4 text-primary" />
                  Difficulty Breakdown (Solved)
                </h3>
              </div>

              {stats.totalSolved === 0 ? (
                <div className="py-12 text-center text-slate-500 font-mono text-xs">
                  Solve problems in the library to populate the difficulty distribution chart!
                </div>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={difficultyData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {difficultyData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#111C2E',
                          borderColor: '#1E2B40',
                          borderRadius: '8px',
                          fontSize: '11px',
                          fontFamily: 'monospace'
                        }}
                      />
                      <Legend
                        verticalAlign="bottom"
                        height={36}
                        formatter={(val) => <span className="text-xs font-mono text-slate-300">{val}</span>}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Java vs. Python Progress Bar Comparison */}
            <div className="lg:col-span-6 bg-surface rounded-xl border border-border p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200 font-mono flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-secondary" />
                  Java vs. Python Solved Comparison
                </h3>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={languageData} margin={{ top: 20, right: 20, left: -20, bottom: 5 }}>
                    <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
                    <YAxis stroke="#64748B" fontSize={11} tickLine={false} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#111C2E',
                        borderColor: '#1E2B40',
                        borderRadius: '8px',
                        fontSize: '11px',
                        fontFamily: 'monospace'
                      }}
                    />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Full-Width Weekly Velocity Chart */}
          <div className="bg-surface rounded-xl border border-border p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200 font-mono flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-primary" />
                  Weekly Study Minutes & Consistency Velocity
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Visualizing day-by-day focused study minutes from your recorded study sessions
                </p>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="analyticsVelocity" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#60A5FA" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#60A5FA" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" stroke="#64748B" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#111C2E',
                      borderColor: '#1E2B40',
                      borderRadius: '8px',
                      fontSize: '11px',
                      fontFamily: 'monospace'
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="studyMinutes"
                    name="Minutes Studied"
                    stroke="#60A5FA"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#analyticsVelocity)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Complete Topic-Wise Detailed Breakdown */}
          <div className="bg-surface rounded-xl border border-border p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200 font-mono flex items-center gap-2">
                <Layers className="w-4 h-4 text-primary" />
                Comprehensive 17-Topic Syllabus Completion
              </h3>
              <span className="text-xs font-mono text-slate-400">
                100% Data-Driven
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {overview?.topicProgress?.map((topic) => {
                const solved = topic.solved_problems || 0;
                const total = topic.total_problems || 0;
                const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
                return (
                  <div key={topic.id} className="bg-background p-3.5 rounded-lg border border-border space-y-2">
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="text-slate-200 font-semibold truncate">{topic.name}</span>
                      <span className="text-primary font-bold">{solved} / {total}</span>
                    </div>
                    <div className="w-full h-2 bg-surface rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all duration-300 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                      <span>{topic.category}</span>
                      <span className="font-semibold text-slate-300">{pct}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
