import React, { useState, useEffect } from 'react';
import {
  CalendarCheck,
  Plus,
  CheckCircle2,
  Circle,
  Clock,
  Trash2,
  Edit2,
  Calendar,
  BookOpen,
  AlertCircle,
  Check,
  X,
  Target,
  Flame,
  ChevronRight
} from 'lucide-react';
import api from '../services/api';
import ConfirmModal from '../components/ConfirmModal';

export default function PlannerPage() {
  const [activeTab, setActiveTab] = useState('tasks'); // 'tasks' or 'sessions'
  const [tasks, setTasks] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);

  // Task Filter state
  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [viewMode, setViewMode] = useState('today'); // 'today', 'tomorrow', 'all'

  // New Task form state
  const [taskTitle, setTaskTitle] = useState('');
  const [taskMinutes, setTaskMinutes] = useState(45);
  const [taskDate, setTaskDate] = useState(todayStr);
  const [taskSubmitting, setTaskSubmitting] = useState(false);

  // New Session form state
  const [sessionDate, setSessionDate] = useState(todayStr);
  const [sessionTopic, setSessionTopic] = useState('Arrays');
  const [sessionDuration, setSessionDuration] = useState(60);
  const [sessionSummary, setSessionSummary] = useState('');
  const [sessionDifficulties, setSessionDifficulties] = useState('');
  const [sessionSubmitting, setSessionSubmitting] = useState(false);
  const [sessionSuccess, setSessionSuccess] = useState(false);

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Load topics for session dropdown
  useEffect(() => {
    async function loadTopics() {
      try {
        const res = await api.get('/topics');
        if (res.data?.topics && res.data.topics.length > 0) {
          setTopics(res.data.topics);
          setSessionTopic(res.data.topics[0].name);
        }
      } catch (err) {
        console.error('Failed to load topics:', err);
      }
    }
    loadTopics();
  }, []);

  // Fetch tasks and sessions
  const fetchData = async () => {
    setLoading(true);
    try {
      const [tasksRes, sessionsRes] = await Promise.all([
        api.get('/tasks'),
        api.get('/sessions')
      ]);

      if (tasksRes.data?.tasks) setTasks(tasksRes.data.tasks);
      if (sessionsRes.data?.sessions) setSessions(sessionsRes.data.sessions);
    } catch (err) {
      console.error('Failed to fetch planner data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Date filter logic for tasks
  const getFilteredTasks = () => {
    if (viewMode === 'all') return tasks;
    if (viewMode === 'tomorrow') {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = tomorrow.toISOString().split('T')[0];
      return tasks.filter((t) => t.scheduled_date === tomorrowStr);
    }
    return tasks.filter((t) => t.scheduled_date === todayStr);
  };

  const filteredTasks = getFilteredTasks();
  const completedCount = filteredTasks.filter((t) => t.completed).length;
  const completionPercentage =
    filteredTasks.length > 0
      ? Math.round((completedCount / filteredTasks.length) * 100)
      : 0;

  const totalPlannedMinutes = filteredTasks.reduce(
    (acc, t) => acc + (t.target_minutes || 0),
    0
  );

  const totalCompletedMinutes = filteredTasks
    .filter((t) => t.completed)
    .reduce((acc, t) => acc + (t.target_minutes || 0), 0);

  // Total recorded study hours
  const totalStudyMinutes = sessions.reduce(
    (acc, s) => acc + (s.duration_minutes || 0),
    0
  );
  const totalStudyHours = (totalStudyMinutes / 60).toFixed(1);

  // Handle task completion toggle
  const handleToggleTask = async (task) => {
    try {
      const updatedStatus = !task.completed;
      // Optimistic update
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, completed: updatedStatus } : t))
      );

      await api.patch(`/tasks/${task.id}`, { completed: updatedStatus });
    } catch (err) {
      console.error('Failed to toggle task:', err);
      // Rollback on error
      fetchData();
    }
  };

  // Handle create task
  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    setTaskSubmitting(true);
    try {
      const res = await api.post('/tasks', {
        title: taskTitle.trim(),
        scheduled_date: taskDate,
        target_minutes: Number(taskMinutes)
      });

      if (res.data?.task) {
        setTasks((prev) => [res.data.task, ...prev]);
        setTaskTitle('');
      }
    } catch (err) {
      alert('Failed to add task: ' + (err.response?.data?.message || err.message));
    } finally {
      setTaskSubmitting(false);
    }
  };

  // Request delete confirmation for task or session
  const requestDeleteTask = (task) => {
    setDeleteTarget({
      type: 'task',
      id: task.id,
      title: task.title
    });
  };

  // Handle create study session
  const handleCreateSession = async (e) => {
    e.preventDefault();
    setSessionSubmitting(true);
    setSessionSuccess(false);

    try {
      const res = await api.post('/sessions', {
        session_date: sessionDate,
        topic: sessionTopic,
        duration_minutes: Number(sessionDuration),
        learning_summary: sessionSummary.trim(),
        difficulties: sessionDifficulties.trim()
      });

      if (res.data?.session) {
        setSessions((prev) => [res.data.session, ...prev]);
        setSessionSummary('');
        setSessionDifficulties('');
        setSessionSuccess(true);
        setTimeout(() => setSessionSuccess(false), 3000);
      }
    } catch (err) {
      alert('Failed to log session: ' + (err.response?.data?.message || err.message));
    } finally {
      setSessionSubmitting(false);
    }
  };

  // Request delete confirmation for study session
  const requestDeleteSession = (session) => {
    setDeleteTarget({
      type: 'session',
      id: session.id,
      title: `${session.topic} (${session.duration_minutes} mins)`
    });
  };

  // Execute confirmed delete
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.type === 'task') {
        await api.delete(`/tasks/${deleteTarget.id}`);
        setTasks((prev) => prev.filter((t) => t.id !== deleteTarget.id));
      } else {
        await api.delete(`/sessions/${deleteTarget.id}`);
        setSessions((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      }
      setDeleteTarget(null);
    } catch (err) {
      alert(
        `Failed to delete ${deleteTarget.type}: ` +
          (err.response?.data?.message || err.message)
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-secondary/10 border border-secondary/20 text-secondary text-xs font-mono font-medium mb-1">
            <CalendarCheck className="w-3.5 h-3.5" />
            <span>DAILY PLANNER & STUDY TIMERS</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
            <span>Execution Center</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Organize daily tasks, track actual study hours, and eliminate preparation friction.
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex bg-surface p-1 rounded-xl border border-border self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('tasks')}
            className={`px-4 py-1.5 text-xs font-mono font-medium rounded-lg transition-all flex items-center gap-2 ${
              activeTab === 'tasks'
                ? 'bg-primary text-background font-bold shadow-md shadow-primary/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Daily Tasks ({filteredTasks.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('sessions')}
            className={`px-4 py-1.5 text-xs font-mono font-medium rounded-lg transition-all flex items-center gap-2 ${
              activeTab === 'sessions'
                ? 'bg-secondary text-slate-900 font-bold shadow-md shadow-secondary/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Study Logs ({sessions.length})</span>
          </button>
        </div>
      </div>

      {activeTab === 'tasks' ? (
        /* --- TAB 1: DAILY TASKS PLANNER --- */
        <div className="space-y-6">
          {/* Quick Metrics & Progress Card */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-surface rounded-xl border border-border p-5 md:col-span-2">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono text-slate-400 uppercase">
                  {viewMode === 'today' ? "Today's" : viewMode === 'tomorrow' ? "Tomorrow's" : 'All'} Completion Rate
                </span>
                <span className="text-sm font-bold font-mono text-primary">
                  {completedCount} of {filteredTasks.length} Done ({completionPercentage}%)
                </span>
              </div>
              {/* Progress Bar */}
              <div className="w-full h-3 bg-background rounded-full overflow-hidden border border-border/80">
                <div
                  className="h-full bg-primary transition-all duration-500 ease-out rounded-full shadow-sm shadow-primary/30"
                  style={{ width: `${completionPercentage}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-[11px] font-mono text-slate-400 mt-3">
                <span>Planned: {totalPlannedMinutes} mins</span>
                <span className="text-primary font-semibold">Completed: {totalCompletedMinutes} mins</span>
              </div>
            </div>

            <div className="bg-surface rounded-xl border border-border p-5 flex flex-col justify-between">
              <div>
                <span className="text-xs font-mono text-slate-400 uppercase">Total Study Logged</span>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-3xl font-bold font-mono text-white">{totalStudyHours}</span>
                  <span className="text-xs text-slate-400 font-mono">hours</span>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 font-mono mt-3">
                {sessions.length} sessions recorded in database
              </p>
            </div>
          </div>

          {/* View Filter Switcher & Add Task Bar */}
          <div className="bg-surface p-4 rounded-xl border border-border space-y-4">
            {/* View Filter Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border/70 text-xs font-mono">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setViewMode('today')}
                  className={`px-3 py-1 rounded-md transition-colors ${
                    viewMode === 'today'
                      ? 'bg-primary/20 text-primary border border-primary/40 font-bold'
                      : 'bg-background text-slate-400 hover:text-white border border-border'
                  }`}
                >
                  Today
                </button>
                <button
                  onClick={() => setViewMode('tomorrow')}
                  className={`px-3 py-1 rounded-md transition-colors ${
                    viewMode === 'tomorrow'
                      ? 'bg-secondary/20 text-secondary border border-secondary/40 font-bold'
                      : 'bg-background text-slate-400 hover:text-white border border-border'
                  }`}
                >
                  Tomorrow
                </button>
                <button
                  onClick={() => setViewMode('all')}
                  className={`px-3 py-1 rounded-md transition-colors ${
                    viewMode === 'all'
                      ? 'bg-slate-700 text-white border border-slate-600 font-bold'
                      : 'bg-background text-slate-400 hover:text-white border border-border'
                  }`}
                >
                  All Tasks ({tasks.length})
                </button>
              </div>

              <span className="text-slate-400 hidden sm:block">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </div>

            {/* Inline Add Task Form */}
            <form onSubmit={handleCreateTask} className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs font-mono">
              <div className="md:col-span-6">
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Solve 3 Binary Search Medium Problems or Revise OOP"
                  className="w-full px-3 py-2.5 bg-background border border-border rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-primary text-sm font-sans"
                />
              </div>

              <div className="md:col-span-3">
                <input
                  type="date"
                  required
                  value={taskDate}
                  onChange={(e) => setTaskDate(e.target.value)}
                  className="w-full px-3 py-2.5 bg-background border border-border rounded-lg text-slate-200 focus:outline-none focus:border-primary text-xs"
                />
              </div>

              <div className="md:col-span-1">
                <select
                  value={taskMinutes}
                  onChange={(e) => setTaskMinutes(Number(e.target.value))}
                  className="w-full px-2 py-2.5 bg-background border border-border rounded-lg text-slate-200 focus:outline-none focus:border-primary text-xs"
                >
                  <option value={15}>15m</option>
                  <option value={30}>30m</option>
                  <option value={45}>45m</option>
                  <option value={60}>60m</option>
                  <option value={90}>90m</option>
                  <option value={120}>2h</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  disabled={taskSubmitting}
                  className="w-full py-2.5 px-3 bg-primary hover:bg-primary-dark disabled:opacity-50 text-background font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-primary/10"
                >
                  <Plus className="w-4 h-4" />
                  <span>{taskSubmitting ? 'Adding...' : 'Add Task'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Tasks List */}
          {loading ? (
            <div className="p-8 text-center text-slate-400 font-mono text-xs flex items-center justify-center gap-2 bg-surface rounded-xl border border-border">
              <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              <span>Loading tasks from database...</span>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="bg-surface/50 border border-dashed border-border rounded-xl p-12 text-center space-y-2">
              <CalendarCheck className="w-8 h-8 text-slate-600 mx-auto" />
              <h3 className="text-base font-semibold text-slate-300 font-mono">No tasks scheduled</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Add your placement preparation tasks above to schedule today's DSA sprints and practice.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredTasks.map((task) => (
                <div
                  key={task.id}
                  className={`p-4 rounded-xl border transition-all flex items-center justify-between gap-4 ${
                    task.completed
                      ? 'bg-surface/40 border-border/60 opacity-75'
                      : 'bg-surface border-border hover:border-border-light shadow-sm'
                  }`}
                >
                  <div className="flex items-center space-x-3.5 min-w-0">
                    <button
                      onClick={() => handleToggleTask(task)}
                      className={`w-6 h-6 rounded-md flex items-center justify-center transition-all ${
                        task.completed
                          ? 'bg-primary text-background border border-primary'
                          : 'border-2 border-slate-600 hover:border-primary text-transparent'
                      }`}
                    >
                      <Check className="w-4 h-4 stroke-[3]" />
                    </button>
                    <div className="min-w-0">
                      <span
                        className={`text-sm font-medium block truncate ${
                          task.completed ? 'line-through text-slate-500' : 'text-slate-100'
                        }`}
                      >
                        {task.title}
                      </span>
                      <div className="flex items-center gap-2 mt-0.5 text-[11px] font-mono text-slate-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-500" />
                          {task.scheduled_date}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-500" />
                          {task.target_minutes} mins
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => requestDeleteTask(task)}
                    title="Delete Task"
                    className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-md transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* --- TAB 2: STUDY SESSIONS LOGGER --- */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Form to log study session */}
          <div className="lg:col-span-5 bg-surface rounded-xl border border-border p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-secondary" />
                <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200 font-mono">
                  Record Study Session
                </h3>
              </div>
            </div>

            {sessionSuccess && (
              <div className="p-3 rounded-lg bg-primary/10 border border-primary/30 text-primary text-xs font-mono flex items-center gap-2 animate-fadeIn">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Session logged successfully to database!</span>
              </div>
            )}

            <form onSubmit={handleCreateSession} className="space-y-4 text-xs font-mono">
              <div>
                <label className="block text-slate-400 mb-1">Session Date *</label>
                <input
                  type="date"
                  required
                  value={sessionDate}
                  onChange={(e) => setSessionDate(e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-slate-100 focus:outline-none focus:border-secondary"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Topic Covered *</label>
                <select
                  value={sessionTopic}
                  onChange={(e) => setSessionTopic(e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-slate-200 focus:outline-none focus:border-secondary"
                >
                  {topics.map((t) => (
                    <option key={t.id} value={t.name}>
                      {t.name} ({t.category})
                    </option>
                  ))}
                  <option value="General Revision">General Revision</option>
                  <option value="Mock Interview">Mock Interview</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Duration (Minutes) *</label>
                <input
                  type="number"
                  min="5"
                  max="720"
                  required
                  value={sessionDuration}
                  onChange={(e) => setSessionDuration(e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-slate-100 focus:outline-none focus:border-secondary font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">What did you learn? (Summary)</label>
                <textarea
                  rows="3"
                  value={sessionSummary}
                  onChange={(e) => setSessionSummary(e.target.value)}
                  placeholder="e.g. Mastered fast-slow pointers in Linked List Cycle II and solved 2 Hard problems..."
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-slate-100 focus:outline-none focus:border-secondary font-sans text-xs"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Roadblocks / Difficulties Faced</label>
                <textarea
                  rows="2"
                  value={sessionDifficulties}
                  onChange={(e) => setSessionDifficulties(e.target.value)}
                  placeholder="e.g. Struggled with boundary conditions on rotated arrays..."
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-slate-100 focus:outline-none focus:border-secondary font-sans text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={sessionSubmitting}
                className="w-full py-2.5 px-4 bg-secondary hover:bg-secondary-dark disabled:opacity-50 text-slate-900 font-bold rounded-lg transition-colors flex items-center justify-center gap-2 shadow-md shadow-secondary/10"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{sessionSubmitting ? 'Logging Session...' : 'Save Study Session'}</span>
              </button>
            </form>
          </div>

          {/* List of past logged sessions */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200 font-mono">
                Recent Study Logs ({sessions.length})
              </h3>
              <span className="text-xs font-mono text-primary font-bold">
                Total: {totalStudyHours} hrs
              </span>
            </div>

            {sessions.length === 0 ? (
              <div className="bg-surface/50 border border-dashed border-border rounded-xl p-12 text-center space-y-2">
                <Clock className="w-8 h-8 text-slate-600 mx-auto" />
                <h4 className="text-sm font-semibold text-slate-300 font-mono">No study sessions recorded yet</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Log your daily study duration on the left to track hours and build consistency.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {sessions.map((session) => (
                  <div
                    key={session.id}
                    className="bg-surface border border-border hover:border-border-light rounded-xl p-4 transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md bg-secondary/10 border border-secondary/20 text-secondary text-xs font-mono font-bold">
                          {session.topic}
                        </span>
                        <span className="text-xs font-mono text-slate-400">
                          {session.session_date}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-surface-hover border border-border text-primary font-mono text-xs font-semibold">
                          {session.duration_minutes} mins
                        </span>
                        <button
                          onClick={() => requestDeleteSession(session)}
                          title="Delete Study Session"
                          className="p-1 text-slate-500 hover:text-rose-400 rounded transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {session.learning_summary && (
                      <p className="text-xs text-slate-300 leading-relaxed font-sans">
                        {session.learning_summary}
                      </p>
                    )}

                    {session.difficulties && (
                      <div className="pt-1 text-[11px] font-mono text-warning/90 flex items-start gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>Roadblock: {session.difficulties}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title={deleteTarget?.type === 'task' ? 'Delete Task' : 'Delete Study Session'}
        message={
          deleteTarget?.type === 'task'
            ? `Are you sure you want to delete the task "${deleteTarget?.title}"? This action cannot be undone.`
            : `Are you sure you want to delete the study session "${deleteTarget?.title}"? This action cannot be undone.`
        }
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
