import React, { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  Code2,
  Clock,
  CheckCircle2,
  Target,
  ArrowRight,
  TrendingUp,
  Activity,
  Layers,
  Sparkles,
  Calendar,
  Check,
  Plus,
  BookOpen,
  Terminal,
  ExternalLink
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import api from '../services/api';

export default function DashboardPage() {
  const { user } = useOutletContext();
  const [overview, setOverview] = useState(null);
  const [weeklyData, setWeeklyData] = useState([]);
  const [loading, setLoading] = useState(true);

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [overviewRes, weeklyRes] = await Promise.all([
        api.get('/analytics/overview'),
        api.get('/analytics/weekly')
      ]);

      if (overviewRes.data) setOverview(overviewRes.data);
      if (weeklyRes.data?.weeklyVelocity) setWeeklyData(weeklyRes.data.weeklyVelocity);
    } catch (err) {
      console.error('Failed to load dashboard statistics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Handle task completion toggle directly from dashboard widget
  const handleToggleTodayTask = async (task) => {
    try {
      const updatedStatus = !task.completed;
      // Optimistic update
      setOverview((prev) => {
        if (!prev) return prev;
        const updatedTasks = prev.todayTasks.map((t) =>
          t.id === task.id ? { ...t, completed: updatedStatus } : t
        );
        const completedCount = updatedTasks.filter((t) => t.completed).length;
        const rate = updatedTasks.length > 0 ? Math.round((completedCount / updatedTasks.length) * 100) : 0;
        return {
          ...prev,
          todayTasks: updatedTasks,
          stats: {
            ...prev.stats,
            todayCompletedCount: completedCount,
            dailyCompletionRate: rate
          }
        };
      });

      await api.patch(`/tasks/${task.id}`, { completed: updatedStatus });
    } catch (err) {
      console.error('Failed to toggle task:', err);
      fetchDashboardData();
    }
  };

  const stats = overview?.stats || {
    totalProblems: 180,
    totalSolved: 0,
    totalPending: 180,
    javaSolved: 0,
    pythonSolved: 0,
    totalStudyHours: '0.0',
    dailyCompletionRate: 0,
    todayTasksCount: 0,
    todayCompletedCount: 0
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-border">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-primary/10 border border-primary/20 text-primary text-xs font-mono font-medium mb-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>COMMAND CENTER ACTIVE</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-sans">
            Welcome back, <span className="text-primary font-mono">{user?.name || 'Developer'}</span>
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Build Skills. Track Progress. Get Placed. • {formattedDate}
          </p>
        </div>

        {/* Quick Action Shortcuts */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          <Link
            to="/problems"
            className="inline-flex items-center gap-2 px-3.5 py-2 bg-primary hover:bg-primary-dark text-background font-bold text-xs font-mono rounded-lg transition-colors shadow-md shadow-primary/10"
          >
            <Plus className="w-4 h-4" />
            <span>Practice Problems</span>
          </Link>
          <Link
            to="/planner"
            className="inline-flex items-center gap-2 px-3.5 py-2 bg-surface hover:bg-surface-hover border border-border text-slate-200 font-mono text-xs rounded-lg transition-colors"
          >
            <Calendar className="w-4 h-4 text-secondary" />
            <span>Plan Today</span>
          </Link>
        </div>
      </div>

      {/* Primary KPI Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Solved */}
        <div className="bg-surface rounded-xl border border-border p-5 hover:border-border-light transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Problems Solved</span>
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <Code2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-white">{stats.totalSolved}</span>
            <span className="text-xs text-slate-400 font-mono">/ {stats.totalProblems} Total</span>
          </div>
          <div className="mt-2 text-[11px] font-mono text-slate-400 flex items-center gap-2">
            <span className="text-amber-400">Java: {stats.javaSolved}</span>
            <span>•</span>
            <span className="text-sky-400">Python: {stats.pythonSolved}</span>
          </div>
        </div>

        {/* Total Pending */}
        <div className="bg-surface rounded-xl border border-border p-5 hover:border-border-light transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Pending Problems</span>
            <div className="p-2 rounded-lg bg-secondary/10 text-secondary">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-white">{stats.totalPending}</span>
            <span className="text-xs text-secondary font-mono">Remaining</span>
          </div>
          <p className="text-[11px] text-slate-400 font-mono mt-2">
            {stats.totalProblems > 0
              ? `${Math.round((stats.totalSolved / stats.totalProblems) * 100)}% Syllabus Covered`
              : '180 Target Library'}
          </p>
        </div>

        {/* Total Study Hours */}
        <div className="bg-surface rounded-xl border border-border p-5 hover:border-border-light transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Total Study Time</span>
            <div className="p-2 rounded-lg bg-warning/10 text-warning">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-white">{stats.totalStudyHours}</span>
            <span className="text-xs text-slate-400 font-mono">Hours</span>
          </div>
          <p className="text-[11px] text-slate-400 font-mono mt-2">
            {stats.totalStudyMinutes} Focused Minutes Logged
          </p>
        </div>

        {/* Daily Completion Rate */}
        <div className="bg-surface rounded-xl border border-border p-5 hover:border-border-light transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Today's Tasks</span>
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-primary">{stats.dailyCompletionRate}%</span>
            <span className="text-xs text-slate-400 font-mono">Done</span>
          </div>
          <p className="text-[11px] text-slate-400 font-mono mt-2">
            {stats.todayCompletedCount} of {stats.todayTasksCount} Tasks Completed
          </p>
        </div>
      </div>

      {/* Middle Grid: Weekly Velocity Chart + Today's Tasks Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly Study Velocity Chart */}
        <div className="lg:col-span-8 bg-surface rounded-xl border border-border p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-border mb-4">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200 font-mono flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                7-Day Study & Problem Velocity
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Minutes studied vs. coding problems solved per day
              </p>
            </div>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-background border border-border text-slate-400">
              Live Database Telemetry
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorMinutes" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#36C98F" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#36C98F" stopOpacity={0} />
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
                  itemStyle={{ color: '#F1F5F9' }}
                />
                <Area
                  type="monotone"
                  dataKey="studyMinutes"
                  name="Study Minutes"
                  stroke="#36C98F"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorMinutes)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-center gap-6 pt-3 border-t border-border/70 text-xs font-mono text-slate-400">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-primary" />
              <span>Minutes Studied</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-secondary" />
              <span>Problems Solved</span>
            </div>
          </div>
        </div>

        {/* Today's Tasks Quick Action Card */}
        <div className="lg:col-span-4 bg-surface rounded-xl border border-border p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-border mb-3">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200 font-mono flex items-center gap-2">
                <Calendar className="w-4 h-4 text-secondary" />
                Today's Plan
              </h2>
              <Link to="/planner" className="text-xs text-primary hover:underline font-mono">
                View All
              </Link>
            </div>

            {overview?.todayTasks?.length === 0 ? (
              <div className="py-8 text-center text-slate-500 font-mono text-xs space-y-2">
                <CheckCircle2 className="w-8 h-8 text-slate-600 mx-auto" />
                <p>No tasks scheduled for today.</p>
                <Link
                  to="/planner"
                  className="inline-block px-3 py-1 rounded bg-surface-hover text-slate-300 hover:text-white border border-border"
                >
                  Schedule Tasks
                </Link>
              </div>
            ) : (
              <div className="space-y-2.5">
                {overview?.todayTasks?.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => handleToggleTodayTask(task)}
                    className={`p-2.5 rounded-lg border cursor-pointer transition-all flex items-center justify-between gap-3 ${
                      task.completed
                        ? 'bg-background/60 border-border/50 text-slate-500'
                        : 'bg-background border-border hover:border-border-light text-slate-200'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <div
                        className={`w-5 h-5 rounded flex items-center justify-center transition-colors ${
                          task.completed
                            ? 'bg-primary text-background'
                            : 'border-2 border-slate-600'
                        }`}
                      >
                        {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                      <span className={`text-xs font-medium truncate ${task.completed ? 'line-through' : ''}`}>
                        {task.title}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 shrink-0">
                      {task.target_minutes}m
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Link
            to="/planner"
            className="w-full mt-4 py-2 px-3 rounded-lg bg-surface-hover hover:bg-surface-accent border border-border text-center text-xs font-mono text-slate-300 hover:text-white transition-colors"
          >
            Manage Daily Tasks & Sessions &rarr;
          </Link>
        </div>
      </div>

      {/* Bottom Grid: Topic Progress Summary + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Topic-Wise Progress Summary */}
        <div className="lg:col-span-7 bg-surface rounded-xl border border-border p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200 font-mono flex items-center gap-2">
              <Layers className="w-4 h-4 text-primary" />
              Topic-Wise Preparation Progress
            </h2>
            <Link to="/problems" className="text-xs text-primary hover:underline font-mono">
              Problem Library
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
            {overview?.topicProgress?.map((topic) => {
              const solved = topic.solved_problems || 0;
              const total = topic.total_problems || 0;
              const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
              return (
                <div key={topic.id} className="bg-background p-3 rounded-lg border border-border/80 space-y-2">
                  <div className="flex justify-between items-center text-xs font-mono">
                    <span className="text-slate-200 font-medium truncate">{topic.name}</span>
                    <span className="text-primary font-bold">{solved} / {total}</span>
                  </div>
                  <div className="w-full h-1.5 bg-surface rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-300 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[10px] font-mono text-slate-500">
                    <span>{topic.category}</span>
                    <span>{pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Activity Log */}
        <div className="lg:col-span-5 bg-surface rounded-xl border border-border p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200 font-mono flex items-center gap-2">
              <Activity className="w-4 h-4 text-secondary" />
              Recent Activity Feed
            </h2>
          </div>

          <div className="space-y-3">
            {overview?.recentActivity?.recentSolved?.length === 0 &&
            overview?.recentActivity?.recentSessions?.length === 0 ? (
              <div className="py-8 text-center text-slate-500 font-mono text-xs">
                No recent activity recorded yet. Start solving problems or log a study session!
              </div>
            ) : (
              <>
                {overview?.recentActivity?.recentSolved?.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2.5 rounded-lg bg-background border border-border/70 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="p-1 rounded bg-primary/10 text-primary">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-medium text-slate-200 truncate">{item.title}</p>
                        <p className="text-[10px] font-mono text-slate-500">
                          Solved in <span className="text-slate-300 font-semibold">{item.language}</span>
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500 shrink-0">
                      {item.activity_time ? new Date(item.activity_time).toLocaleDateString() : 'Recent'}
                    </span>
                  </div>
                ))}

                {overview?.recentActivity?.recentSessions?.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2.5 rounded-lg bg-background border border-border/70 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="p-1 rounded bg-secondary/10 text-secondary">
                        <Clock className="w-3.5 h-3.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-medium text-slate-200 truncate">{item.title}</p>
                        <p className="text-[10px] font-mono text-slate-500">
                          Study Session • <span className="text-secondary font-semibold">{item.duration_minutes}m</span>
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500 shrink-0">
                      {item.activity_time ? new Date(item.activity_time).toLocaleDateString() : 'Recent'}
                    </span>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
