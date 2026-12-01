import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Search,
  Plus,
  ExternalLink,
  Edit2,
  Trash2,
  AlertTriangle,
  Zap,
  Code2,
  Sparkles,
  X,
  Clock,
  CheckCircle2,
  ChevronDown
} from 'lucide-react';
import api from '../services/api';
import ConfirmModal from '../components/ConfirmModal';

export default function NotesPage() {
  const [notes, setNotes] = useState([]);
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter state
  const [activeTab, setActiveTab] = useState('revision'); // 'revision' or 'all'
  const [search, setSearch] = useState('');
  const [languageFilter, setLanguageFilter] = useState('All');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [formData, setFormData] = useState({
    problem_id: '',
    language: 'Java',
    approach: '',
    mistakes: '',
    complexity_time: 'O(N)',
    complexity_space: 'O(1)',
    revision_notes: '',
    needs_revision: true
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteNoteTarget, setDeleteNoteTarget] = useState(null);
  const [deletingNote, setDeletingNote] = useState(false);
  const isFirstFetchRef = useRef(true);

  // Fetch problems for dropdown in modal
  useEffect(() => {
    async function fetchProblemsList() {
      try {
        const res = await api.get('/problems');
        if (res.data?.problems) {
          setProblems(res.data.problems);
        }
      } catch (err) {
        console.error('Failed to load problems:', err);
      }
    }
    fetchProblemsList();
  }, []);

  // Fetch notes
  const fetchNotes = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (languageFilter !== 'All') params.language = languageFilter;
      if (activeTab === 'revision') params.needsRevision = 'true';

      const res = await api.get('/notes', { params });
      if (res.data?.notes) {
        setNotes(res.data.notes);
      }
    } catch (err) {
      console.error('Failed to fetch notes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isFirstFetchRef.current) {
      isFirstFetchRef.current = false;
      fetchNotes();
      return;
    }
    const timer = setTimeout(() => {
      fetchNotes();
    }, search ? 200 : 0);
    return () => clearTimeout(timer);
  }, [activeTab, search, languageFilter]);

  // Toggle Needs Revision state
  const handleToggleRevision = async (note) => {
    try {
      const newStatus = !note.needs_revision;
      // Optimistic update
      setNotes((prev) =>
        prev.map((n) => (n.id === note.id ? { ...n, needs_revision: newStatus } : n))
      );

      await api.post('/notes', {
        problem_id: note.problem_id,
        language: note.language,
        approach: note.approach,
        mistakes: note.mistakes,
        complexity_time: note.complexity_time,
        complexity_space: note.complexity_space,
        revision_notes: note.revision_notes,
        needs_revision: newStatus
      });
    } catch (err) {
      console.error('Failed to toggle revision flag:', err);
      fetchNotes();
    }
  };

  // Request delete confirmation for note
  const requestDeleteNote = (note) => {
    setDeleteNoteTarget({
      id: note.id,
      title: note.problem_title || 'this problem note'
    });
  };

  // Confirm delete note
  const handleConfirmDeleteNote = async () => {
    if (!deleteNoteTarget) return;
    setDeletingNote(true);
    try {
      await api.delete(`/notes/${deleteNoteTarget.id}`);
      setNotes((prev) => prev.filter((n) => n.id !== deleteNoteTarget.id));
      setDeleteNoteTarget(null);
    } catch (err) {
      alert('Failed to delete note: ' + (err.response?.data?.message || err.message));
    } finally {
      setDeletingNote(false);
    }
  };

  // Open Add/Edit Modal
  const openAddModal = (preselectedProblemId = '') => {
    setEditingNote(null);
    setFormData({
      problem_id: preselectedProblemId || (problems.length > 0 ? problems[0].id : ''),
      language: 'Java',
      approach: '',
      mistakes: '',
      complexity_time: 'O(N)',
      complexity_space: 'O(1)',
      revision_notes: '',
      needs_revision: true
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (note) => {
    setEditingNote(note);
    setFormData({
      problem_id: note.problem_id,
      language: note.language,
      approach: note.approach || '',
      mistakes: note.mistakes || '',
      complexity_time: note.complexity_time || '',
      complexity_space: note.complexity_space || '',
      revision_notes: note.revision_notes || '',
      needs_revision: note.needs_revision || false
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.problem_id) {
      setFormError('Please select a problem.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingNote) {
        await api.put(`/notes/${editingNote.id}`, formData);
      } else {
        await api.post('/notes', formData);
      }
      setModalOpen(false);
      fetchNotes();
    } catch (err) {
      setFormError(err.response?.data?.message || err.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const revisionCount = notes.filter((n) => n.needs_revision).length;

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-warning/10 border border-warning/20 text-warning text-xs font-mono font-medium mb-1">
            <Bookmark className="w-3.5 h-3.5" />
            <span>ACTIVE REVISION VAULT</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
            <BookOpen className="w-7 h-7 text-primary" />
            Notes & Revision Queue
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Retain mastery: approaches, edge case mistakes, time/space complexity, and spaced revision reminders.
          </p>
        </div>

        <button
          onClick={() => openAddModal()}
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-dark text-background font-semibold rounded-lg text-xs font-mono transition-all shadow-md shadow-primary/10 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Problem Note</span>
        </button>
      </div>

      {/* Tabs & Search Filter Bar */}
      <div className="bg-surface p-4 rounded-xl border border-border space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {/* View Mode Tabs */}
          <div className="flex bg-background p-1 rounded-xl border border-border">
            <button
              onClick={() => setActiveTab('revision')}
              className={`px-4 py-1.5 text-xs font-mono font-medium rounded-lg transition-all flex items-center gap-2 ${
                activeTab === 'revision'
                  ? 'bg-warning text-slate-900 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5 fill-current" />
              <span>Needs Revision Queue</span>
            </button>
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-1.5 text-xs font-mono font-medium rounded-lg transition-all flex items-center gap-2 ${
                activeTab === 'all'
                  ? 'bg-surface text-primary border border-border font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>All Saved Notes</span>
            </button>
          </div>

          {/* Language Selector */}
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="text-slate-500">Language:</span>
            <select
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              className="bg-background border border-border rounded-lg text-slate-300 px-3 py-1.5 text-xs focus:outline-none focus:border-primary"
            >
              <option value="All">All Languages</option>
              <option value="Java">Java</option>
              <option value="Python">Python</option>
            </select>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes by problem title, initial approach, or mistakes made..."
            className="w-full pl-10 pr-4 py-2 bg-background border border-border rounded-lg text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Notes List */}
      {loading ? (
        <div className="p-12 text-center text-slate-400 font-mono text-xs flex items-center justify-center gap-2 bg-surface rounded-xl border border-border">
          <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span>Loading problem notes from database...</span>
        </div>
      ) : notes.length === 0 ? (
        <div className="bg-surface/50 border border-dashed border-border rounded-xl p-12 text-center space-y-3">
          <Bookmark className="w-8 h-8 text-slate-600 mx-auto" />
          <h3 className="text-base font-semibold text-slate-300 font-mono">
            {activeTab === 'revision'
              ? 'No problems in your Revision Queue'
              : 'No problem notes created yet'}
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {activeTab === 'revision'
              ? 'Mark important problems for revision in the Problem Library or save personal notes.'
              : 'Save approaches, edge cases, and Big-O complexities to accelerate placement interview readiness.'}
          </p>
          <button
            onClick={() => openAddModal()}
            className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-dark text-background text-xs font-mono font-bold"
          >
            Create Your First Note
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {notes.map((note) => (
            <div
              key={note.id}
              className="bg-surface border border-border hover:border-border-light rounded-xl p-5 space-y-4 transition-all flex flex-col justify-between"
            >
              {/* Header: Title, Platform, Language, Revision Toggle */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                        note.language === 'Java'
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                          : 'bg-sky-500/10 text-sky-400 border border-sky-500/30'
                      }`}
                    >
                      {note.language}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-surface-hover border border-border text-slate-400">
                      {note.difficulty || 'DSA'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleToggleRevision(note)}
                      title={note.needs_revision ? 'In Revision Queue (Click to unflag)' : 'Add to Revision Queue'}
                      className={`p-1.5 rounded-lg border transition-colors ${
                        note.needs_revision
                          ? 'bg-warning/10 text-warning border-warning/30'
                          : 'bg-background text-slate-600 hover:text-slate-300 border-border'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5 fill-current" />
                    </button>
                    <button
                      onClick={() => openEditModal(note)}
                      className="p-1.5 rounded-lg bg-background text-slate-500 hover:text-slate-200 border border-border"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => requestDeleteNote(note)}
                      title="Delete Note"
                      className="p-1.5 rounded-lg bg-background text-slate-500 hover:text-rose-400 border border-border"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <a
                  href={note.problem_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-base font-semibold text-white hover:text-primary transition-colors flex items-center gap-1.5 group"
                >
                  <span className="truncate">{note.problem_title}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-primary shrink-0" />
                </a>

                {/* Big-O Complexity tags */}
                <div className="flex items-center gap-3 pt-1 text-xs font-mono">
                  <span className="text-slate-400">
                    Time: <strong className="text-primary">{note.complexity_time || 'O(N)'}</strong>
                  </span>
                  <span>•</span>
                  <span className="text-slate-400">
                    Space: <strong className="text-secondary">{note.complexity_space || 'O(1)'}</strong>
                  </span>
                </div>
              </div>

              {/* Note Content Blocks */}
              <div className="space-y-3 pt-2 border-t border-border/70 text-xs">
                {note.approach && (
                  <div>
                    <span className="text-[10px] font-mono uppercase text-slate-400 block mb-0.5">
                      Initial Approach
                    </span>
                    <p className="text-slate-300 leading-relaxed font-sans bg-background/50 p-2.5 rounded-lg border border-border/50">
                      {note.approach}
                    </p>
                  </div>
                )}

                {note.mistakes && (
                  <div>
                    <span className="text-[10px] font-mono uppercase text-rose-400 flex items-center gap-1 mb-0.5">
                      <AlertTriangle className="w-3 h-3" />
                      Mistakes & Edge Cases Encountered
                    </span>
                    <p className="text-rose-300/90 leading-relaxed font-sans bg-rose-500/5 p-2.5 rounded-lg border border-rose-500/20">
                      {note.mistakes}
                    </p>
                  </div>
                )}

                {note.revision_notes && (
                  <div>
                    <span className="text-[10px] font-mono uppercase text-primary flex items-center gap-1 mb-0.5">
                      <Zap className="w-3 h-3" />
                      Optimized Approach & Revision Notes
                    </span>
                    <p className="text-slate-200 leading-relaxed font-sans bg-primary/5 p-2.5 rounded-lg border border-primary/20">
                      {note.revision_notes}
                    </p>
                  </div>
                )}
              </div>

              <div className="pt-2 text-[10px] font-mono text-slate-500 flex justify-between items-center">
                <span>Updated: {new Date(note.updated_at).toLocaleDateString()}</span>
                {note.needs_revision && (
                  <span className="text-warning font-semibold flex items-center gap-1">
                    <Bookmark className="w-2.5 h-2.5 fill-current" />
                    Needs Revision
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Note Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-surface border border-border rounded-2xl w-full max-w-lg shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-border mb-4">
              <h3 className="text-base font-bold text-white font-mono flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />
                {editingNote ? 'Edit Problem Note' : 'Create Problem Note'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-mono">
                {formError}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs font-mono">
              <div>
                <label className="block text-slate-400 mb-1">Target Coding Problem *</label>
                <select
                  required
                  disabled={!!editingNote}
                  value={formData.problem_id}
                  onChange={(e) => setFormData({ ...formData, problem_id: e.target.value })}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-slate-200 focus:outline-none focus:border-primary text-xs"
                >
                  <option value="">Select a problem...</option>
                  {problems.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.difficulty} - {p.platform})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Language *</label>
                  <select
                    value={formData.language}
                    onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-slate-200 focus:outline-none focus:border-primary"
                  >
                    <option value="Java">Java</option>
                    <option value="Python">Python</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Time Complexity</label>
                  <input
                    type="text"
                    value={formData.complexity_time}
                    onChange={(e) => setFormData({ ...formData, complexity_time: e.target.value })}
                    placeholder="e.g. O(N log N)"
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-slate-100 focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Space Complexity</label>
                  <input
                    type="text"
                    value={formData.complexity_space}
                    onChange={(e) => setFormData({ ...formData, complexity_space: e.target.value })}
                    placeholder="e.g. O(1)"
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-slate-100 focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Initial / Brute Force Approach</label>
                <textarea
                  rows="2"
                  value={formData.approach}
                  onChange={(e) => setFormData({ ...formData, approach: e.target.value })}
                  placeholder="Describe your first thought process, naive solution, or baseline idea..."
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-slate-100 focus:outline-none focus:border-primary font-sans text-xs"
                />
              </div>

              <div>
                <label className="block text-rose-400 mb-1">Mistakes & Edge Cases Encountered</label>
                <textarea
                  rows="2"
                  value={formData.mistakes}
                  onChange={(e) => setFormData({ ...formData, mistakes: e.target.value })}
                  placeholder="What tripped you up? Boundary checks, overflow, off-by-one errors..."
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-slate-100 focus:outline-none focus:border-rose-400 font-sans text-xs"
                />
              </div>

              <div>
                <label className="block text-primary mb-1">Optimized Approach & Key Takeaways</label>
                <textarea
                  rows="3"
                  value={formData.revision_notes}
                  onChange={(e) => setFormData({ ...formData, revision_notes: e.target.value })}
                  placeholder="The optimal data structure, two pointers, sliding window trick, or DP recurrence relation..."
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-slate-100 focus:outline-none focus:border-primary font-sans text-xs"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="needs_revision"
                  checked={formData.needs_revision}
                  onChange={(e) => setFormData({ ...formData, needs_revision: e.target.checked })}
                  className="rounded border-border bg-background text-warning focus:ring-0"
                />
                <label htmlFor="needs_revision" className="text-slate-300 cursor-pointer text-xs">
                  Mark in Needs Revision Queue
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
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
                  className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-dark text-background font-bold"
                >
                  {submitting ? 'Saving...' : editingNote ? 'Update Note' : 'Save Note'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteNoteTarget)}
        title="Delete Note"
        message={`Are you sure you want to delete the note for "${deleteNoteTarget?.title}"? This action cannot be undone.`}
        confirmText="Delete Note"
        cancelText="Cancel"
        variant="danger"
        loading={deletingNote}
        onConfirm={handleConfirmDeleteNote}
        onCancel={() => setDeleteNoteTarget(null)}
      />
    </div>
  );
}
