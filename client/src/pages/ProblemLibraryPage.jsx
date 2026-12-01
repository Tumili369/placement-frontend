import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Code2,
  Search,
  Filter,
  Plus,
  ExternalLink,
  Bookmark,
  CheckCircle2,
  Clock,
  RotateCcw,
  Trash2,
  Edit,
  X,
  AlertCircle,
  Sparkles,
  ChevronDown,
  BookOpen
} from 'lucide-react';
import api from '../services/api';

export default function ProblemLibraryPage() {
  const [problems, setProblems] = useState([]);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [visibleCount, setVisibleCount] = useState(25);

  // Filters state
  const [search, setSearch] = useState('');
  const [platform, setPlatform] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [selectedTopicId, setSelectedTopicId] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [languageFilter, setLanguageFilter] = useState('All');
  const [needsRevisionOnly, setNeedsRevisionOnly] = useState(false);
  const [sortBy, setSortBy] = useState('recent');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProblem, setEditingProblem] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    platform: 'LeetCode',
    problem_url: '',
    difficulty: 'Easy',
    topic_ids: [],
    description: ''
  });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const isFirstFetchRef = useRef(true);
  const abortControllerRef = useRef(null);

  // Fetch topics
  useEffect(() => {
    async function loadTopics() {
      try {
        const res = await api.get('/topics');
        if (res.data?.topics) {
          setTopics(res.data.topics);
        }
      } catch (err) {
        console.error('Failed to load topics:', err);
      }
    }
    loadTopics();
  }, []);

  // Fetch problems with current filters
  const fetchProblems = async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoading(true);
    setFetchError('');
    try {
      const params = {};
      if (search) params.search = search;
      if (platform !== 'All') params.platform = platform;
      if (difficulty !== 'All') params.difficulty = difficulty;
      if (selectedTopicId !== 'All') params.topicId = selectedTopicId;
      if (statusFilter !== 'All') params.status = statusFilter;
      if (languageFilter !== 'All') params.language = languageFilter;
      if (needsRevisionOnly) params.needsRevision = 'true';
      if (sortBy) params.sort = sortBy;

      const res = await api.get('/problems', { params, signal: controller.signal });
      if (res.data?.problems) {
        setProblems(res.data.problems);
        setVisibleCount(25);
      }
    } catch (err) {
      if (err.name === 'CanceledError' || err.code === 'ERR_CANCELED') {
        return;
      }
      console.error('Failed to fetch problems:', err);
      setFetchError(err.message || 'Unable to load problems. Please check your connection and try again.');
    } finally {
      if (abortControllerRef.current === controller) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    if (isFirstFetchRef.current) {
      isFirstFetchRef.current = false;
      fetchProblems();
      return () => {
        if (abortControllerRef.current) abortControllerRef.current.abort();
      };
    }
    const timer = setTimeout(() => {
      fetchProblems();
    }, search ? 250 : 0);
    return () => {
      clearTimeout(timer);
    };
  }, [search, platform, difficulty, selectedTopicId, statusFilter, languageFilter, needsRevisionOnly, sortBy]);

  // Update Java or Python attempt
  const handleAttemptUpdate = async (problemId, language, newStatus, currentAttempt = {}) => {
    try {
      const payload = {
        problem_id: problemId,
        language,
        status: newStatus,
        attempt_count: (currentAttempt.attempt_count || 0) + 1,
        time_taken_minutes: currentAttempt.time_taken_minutes || 0,
        needs_revision: currentAttempt.needs_revision || false
      };

      await api.post('/problems/attempts', payload);
      // Optimistically update local problem state
      setProblems((prev) =>
        prev.map((prob) => {
          if (prob.id === problemId) {
            const existingAttempts = Array.isArray(prob.attempts) ? prob.attempts : [];
            const otherAttempts = existingAttempts.filter((a) => a.language !== language);
            return {
              ...prob,
              attempts: [...otherAttempts, { ...payload, solved_at: newStatus === 'Solved' ? new Date().toISOString() : null }]
            };
          }
          return prob;
        })
      );
    } catch (err) {
      console.error('Failed to update attempt:', err);
      alert('Error updating status: ' + (err.response?.data?.message || err.message));
    }
  };

  // Toggle revision flag
  const handleToggleRevision = async (problemId, language, currentAttempt = {}) => {
    try {
      const newRevisionState = !currentAttempt.needs_revision;
      const payload = {
        problem_id: problemId,
        language,
        status: currentAttempt.status || 'Not Started',
        attempt_count: currentAttempt.attempt_count || 1,
        time_taken_minutes: currentAttempt.time_taken_minutes || 0,
        needs_revision: newRevisionState
      };

      await api.post('/problems/attempts', payload);

      setProblems((prev) =>
        prev.map((prob) => {
          if (prob.id === problemId) {
            const existingAttempts = Array.isArray(prob.attempts) ? prob.attempts : [];
            const otherAttempts = existingAttempts.filter((a) => a.language !== language);
            return {
              ...prob,
              attempts: [...otherAttempts, { ...currentAttempt, needs_revision: newRevisionState }]
            };
          }
          return prob;
        })
      );
    } catch (err) {
      console.error('Failed to toggle revision flag:', err);
    }
  };

  // Delete problem
  const handleDeleteProblem = async (problemId, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;
    try {
      await api.delete(`/problems/${problemId}`);
      setProblems((prev) => prev.filter((p) => p.id !== problemId));
    } catch (err) {
      alert('Failed to delete problem: ' + (err.response?.data?.message || err.message));
    }
  };

  // Open modal for add or edit
  const openAddModal = () => {
    setEditingProblem(null);
    setFormData({
      title: '',
      platform: 'LeetCode',
      problem_url: '',
      difficulty: 'Easy',
      topic_ids: topics.length > 0 ? [topics[0].id] : [],
      description: ''
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (problem) => {
    setEditingProblem(problem);
    setFormData({
      title: problem.title,
      platform: problem.platform,
      problem_url: problem.problem_url,
      difficulty: problem.difficulty,
      topic_ids: problem.topics?.map((t) => t.id) || [],
      description: problem.description || ''
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.title || !formData.problem_url) {
      setFormError('Title and problem URL are required.');
      return;
    }

    if (formData.topic_ids.length === 0) {
      setFormError('Please select at least one topic.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingProblem) {
        await api.put(`/problems/${editingProblem.id}`, formData);
      } else {
        await api.post('/problems', formData);
      }
      setModalOpen(false);
      fetchProblems();
    } catch (err) {
      setFormError(err.response?.data?.message || err.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Page Title & Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-primary/10 border border-primary/20 text-primary text-xs font-mono font-medium mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>LEARNING LIBRARY ({problems.length} Available)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
            <Code2 className="w-7 h-7 text-primary" />
            Problem Library
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Independent Java & Python attempt tracking, LeetCode/Striver links, and category management.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-dark text-background font-semibold rounded-lg text-xs font-mono transition-all shadow-md shadow-primary/10 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Custom Problem</span>
        </button>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-surface p-4 rounded-xl border border-border space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="relative md:col-span-5">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title or keyword..."
              className="w-full pl-10 pr-4 py-2 bg-background border border-border rounded-lg text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-primary transition-colors"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 text-xs"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Platform Filter */}
          <div className="md:col-span-2">
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="w-full bg-background border border-border rounded-lg text-xs text-slate-300 px-3 py-2 focus:outline-none focus:border-primary"
            >
              <option value="All">All Platforms</option>
              <option value="LeetCode">LeetCode</option>
              <option value="HackerRank">HackerRank</option>
              <option value="Striver">Striver</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Topic Filter */}
          <div className="md:col-span-3">
            <select
              value={selectedTopicId}
              onChange={(e) => setSelectedTopicId(e.target.value)}
              className="w-full bg-background border border-border rounded-lg text-xs text-slate-300 px-3 py-2 focus:outline-none focus:border-primary"
            >
              <option value="All">All Topics ({topics.length})</option>
              {topics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.category})
                </option>
              ))}
            </select>
          </div>

          {/* Difficulty Filter */}
          <div className="md:col-span-2">
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full bg-background border border-border rounded-lg text-xs text-slate-300 px-3 py-2 focus:outline-none focus:border-primary"
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
        </div>

        {/* Second Filter Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/60 text-xs font-mono">
          <div className="flex flex-wrap items-center gap-3">
            {/* Status Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-background border border-border rounded-md px-2.5 py-1 text-slate-300 text-xs"
              >
                <option value="All">All</option>
                <option value="Solved">Solved</option>
                <option value="In Progress">In Progress</option>
                <option value="Needs Revision">Needs Revision</option>
                <option value="Not Started">Not Started</option>
              </select>
            </div>

            {/* Language Progress Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500">Language:</span>
              <select
                value={languageFilter}
                onChange={(e) => setLanguageFilter(e.target.value)}
                className="bg-background border border-border rounded-md px-2.5 py-1 text-slate-300 text-xs"
              >
                <option value="All">Java & Python</option>
                <option value="Java">Java Only</option>
                <option value="Python">Python Only</option>
              </select>
            </div>

            {/* Needs Revision toggle */}
            <label className="flex items-center gap-2 cursor-pointer select-none text-slate-400 hover:text-slate-200">
              <input
                type="checkbox"
                checked={needsRevisionOnly}
                onChange={(e) => setNeedsRevisionOnly(e.target.checked)}
                className="rounded border-border bg-background text-primary focus:ring-0 w-3.5 h-3.5"
              />
              <span>Needs Revision Queue</span>
            </label>
          </div>

          {/* Sort order */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-background border border-border rounded-md px-2.5 py-1 text-slate-300 text-xs"
            >
              <option value="recent">Recently Added</option>
              <option value="title_asc">Title (A-Z)</option>
              <option value="difficulty">Difficulty (Easy-Hard)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Problems List View */}
      {loading ? (
        <div className="p-12 text-center text-slate-400 font-mono text-xs flex flex-col items-center gap-2 bg-surface rounded-xl border border-border">
          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span>Loading verified problems from database...</span>
        </div>
      ) : fetchError ? (
        <div className="bg-rose-500/5 border border-rose-500/30 rounded-xl p-10 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
          <h3 className="text-base font-semibold text-rose-300 font-mono">Failed to load Problem Library</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">{fetchError}</p>
          <button
            onClick={fetchProblems}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary hover:bg-primary-dark text-background text-xs font-mono font-bold transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      ) : problems.length === 0 ? (
        <div className="bg-surface/50 border border-dashed border-border rounded-xl p-12 text-center space-y-3">
          <Code2 className="w-8 h-8 text-slate-600 mx-auto" />
          <h3 className="text-base font-semibold text-slate-300 font-mono">No problems match your filters</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try resetting your search query or filters to browse the complete library.
          </p>
          <button
            onClick={() => {
              setSearch('');
              setPlatform('All');
              setDifficulty('All');
              setSelectedTopicId('All');
              setStatusFilter('All');
              setLanguageFilter('All');
              setNeedsRevisionOnly(false);
            }}
            className="px-3 py-1.5 rounded-lg bg-surface-hover text-slate-300 text-xs font-mono hover:text-white border border-border"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {problems.slice(0, visibleCount).map((problem) => {
            const javaAttempt = problem.attempts?.find((a) => a.language === 'Java') || { status: 'Not Started' };
            const pythonAttempt = problem.attempts?.find((a) => a.language === 'Python') || { status: 'Not Started' };

            const difficultyColors = {
              Easy: 'bg-primary/10 text-primary border-primary/30',
              Medium: 'bg-warning/10 text-warning border-warning/30',
              Hard: 'bg-rose-500/10 text-rose-400 border-rose-500/30'
            };

            const statusColors = {
              'Solved': 'bg-primary/20 text-primary border-primary/40',
              'In Progress': 'bg-secondary/20 text-secondary border-secondary/40',
              'Needs Revision': 'bg-warning/20 text-warning border-warning/40',
              'Not Started': 'bg-slate-800 text-slate-400 border-border'
            };

            return (
              <div
                key={problem.id}
                className="bg-surface border border-border hover:border-border-light rounded-xl p-4 sm:p-5 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                {/* Left Section: Title, Platform, Difficulty, Topics */}
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-md border ${
                        difficultyColors[problem.difficulty] || 'text-slate-400'
                      }`}
                    >
                      {problem.difficulty}
                    </span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-surface-hover border border-border text-slate-300">
                      {problem.platform}
                    </span>
                    {problem.topics?.map((t) => (
                      <span
                        key={t.id}
                        className="text-[10px] font-mono px-2 py-0.5 rounded bg-background border border-border text-slate-400"
                      >
                        {t.name}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 min-w-0">
                    <a
                      href={problem.problem_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-base font-semibold text-slate-100 hover:text-primary transition-colors flex items-center gap-1.5 group min-w-0 max-w-full"
                    >
                      <span className="truncate">{problem.title}</span>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-primary shrink-0 transition-colors" />
                    </a>
                  </div>
                </div>

                {/* Right Section: Independent Java & Python Attempts & Actions */}
                <div className="flex flex-wrap items-center gap-3 sm:gap-4 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-border/70">
                  {/* Java Attempt Status Selector */}
                  <div className="flex items-center gap-1.5 bg-background p-1.5 rounded-lg border border-border">
                    <span className="text-[11px] font-mono font-bold text-amber-400 px-1.5">JAVA</span>
                    <select
                      value={javaAttempt.status}
                      onChange={(e) => handleAttemptUpdate(problem.id, 'Java', e.target.value, javaAttempt)}
                      className={`text-[11px] font-mono font-semibold rounded px-2 py-1 border transition-colors cursor-pointer ${
                        statusColors[javaAttempt.status]
                      }`}
                    >
                      <option value="Not Started" className="bg-surface text-slate-300">Not Started</option>
                      <option value="In Progress" className="bg-surface text-secondary">In Progress</option>
                      <option value="Solved" className="bg-surface text-primary">Solved</option>
                      <option value="Needs Revision" className="bg-surface text-warning">Needs Revision</option>
                    </select>
                    <button
                      onClick={() => handleToggleRevision(problem.id, 'Java', javaAttempt)}
                      title={javaAttempt.needs_revision ? 'Marked for Revision' : 'Mark for Revision'}
                      className={`p-1 rounded transition-colors ${
                        javaAttempt.needs_revision ? 'text-warning bg-warning/10' : 'text-slate-600 hover:text-slate-400'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5 fill-current" />
                    </button>
                  </div>

                  {/* Python Attempt Status Selector */}
                  <div className="flex items-center gap-1.5 bg-background p-1.5 rounded-lg border border-border">
                    <span className="text-[11px] font-mono font-bold text-sky-400 px-1.5">PYTHON</span>
                    <select
                      value={pythonAttempt.status}
                      onChange={(e) => handleAttemptUpdate(problem.id, 'Python', e.target.value, pythonAttempt)}
                      className={`text-[11px] font-mono font-semibold rounded px-2 py-1 border transition-colors cursor-pointer ${
                        statusColors[pythonAttempt.status]
                      }`}
                    >
                      <option value="Not Started" className="bg-surface text-slate-300">Not Started</option>
                      <option value="In Progress" className="bg-surface text-secondary">In Progress</option>
                      <option value="Solved" className="bg-surface text-primary">Solved</option>
                      <option value="Needs Revision" className="bg-surface text-warning">Needs Revision</option>
                    </select>
                    <button
                      onClick={() => handleToggleRevision(problem.id, 'Python', pythonAttempt)}
                      title={pythonAttempt.needs_revision ? 'Marked for Revision' : 'Mark for Revision'}
                      className={`p-1 rounded transition-colors ${
                        pythonAttempt.needs_revision ? 'text-warning bg-warning/10' : 'text-slate-600 hover:text-slate-400'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5 fill-current" />
                    </button>
                  </div>

                  {/* Notes, Edit & Delete Actions */}
                  <div className="flex items-center gap-1">
                    <Link
                      to="/notes"
                      title="View / Add Problem Notes"
                      className="p-1.5 text-slate-500 hover:text-primary hover:bg-primary/10 rounded-md transition-colors"
                    >
                      <BookOpen className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => openEditModal(problem)}
                      title="Edit Problem"
                      className="p-1.5 text-slate-500 hover:text-slate-200 hover:bg-surface-hover rounded-md transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteProblem(problem.id, problem.title)}
                      title="Delete Problem"
                      className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-md transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {visibleCount < problems.length && (
            <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 25)}
                className="px-4 py-2 rounded-lg bg-surface hover:bg-surface-hover border border-border text-xs font-mono text-slate-200 transition-colors"
              >
                Load More ({Math.min(25, problems.length - visibleCount)} more of {problems.length - visibleCount} remaining)
              </button>
              <button
                type="button"
                onClick={() => setVisibleCount(problems.length)}
                className="px-4 py-2 rounded-lg bg-primary/10 hover:bg-primary/20 border border-primary/30 text-xs font-mono text-primary transition-colors"
              >
                Show All ({problems.length})
              </button>
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Problem Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-surface border border-border rounded-2xl w-full max-w-lg shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-border mb-4">
              <h3 className="text-base font-bold text-white font-mono flex items-center gap-2">
                <Code2 className="w-5 h-5 text-primary" />
                {editingProblem ? 'Edit Problem' : 'Add New Problem'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-mono flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs font-mono">
              <div>
                <label className="block text-slate-400 mb-1">Problem Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Trapping Rain Water"
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-slate-100 focus:outline-none focus:border-primary text-sm font-sans"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Platform *</label>
                  <select
                    value={formData.platform}
                    onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-slate-200 focus:outline-none focus:border-primary"
                  >
                    <option value="LeetCode">LeetCode</option>
                    <option value="HackerRank">HackerRank</option>
                    <option value="Striver">Striver</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Difficulty *</label>
                  <select
                    value={formData.difficulty}
                    onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-slate-200 focus:outline-none focus:border-primary"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Problem URL *</label>
                <input
                  type="url"
                  required
                  value={formData.problem_url}
                  onChange={(e) => setFormData({ ...formData, problem_url: e.target.value })}
                  placeholder="https://leetcode.com/problems/..."
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-slate-100 focus:outline-none focus:border-primary text-xs"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Select Topic(s) *</label>
                <select
                  multiple
                  value={formData.topic_ids}
                  onChange={(e) => {
                    const selected = Array.from(e.target.selectedOptions, (option) => option.value);
                    setFormData({ ...formData, topic_ids: selected });
                  }}
                  className="w-full h-24 px-3 py-2 bg-background border border-border rounded-lg text-slate-200 focus:outline-none focus:border-primary"
                >
                  {topics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.category})
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-slate-500 mt-1">Hold Ctrl (or Cmd) to select multiple topics.</p>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Description / Notes (Optional)</label>
                <textarea
                  rows="2"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Key concepts, trick observations, or edge cases..."
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-slate-100 focus:outline-none focus:border-primary font-sans text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-surface-hover text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-dark text-background font-bold flex items-center gap-2 shadow-md shadow-primary/10"
                >
                  {submitting ? 'Saving...' : editingProblem ? 'Update Problem' : 'Add Problem'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
