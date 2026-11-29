import React from 'react';
import { Code2, Filter, Search, Plus, Terminal } from 'lucide-react';

export default function ProblemLibraryPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Code2 className="w-6 h-6 text-primary" />
            Problem Library
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Independent Java & Python attempt tracking, LeetCode/Striver links, and category management.
          </p>
        </div>
        <button
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-dark text-background font-semibold rounded-lg text-sm transition-colors shadow-sm"
          onClick={() => alert('Problem creation will be enabled in Milestone 4 upon database connection.')}
        >
          <Plus className="w-4 h-4" />
          <span>Add Problem</span>
        </button>
      </div>

      {/* Filter and Search Bar preview */}
      <div className="bg-surface p-4 rounded-xl border border-border grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="relative md:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search problems by title, platform or tag..."
            disabled
            className="w-full pl-9 pr-4 py-2 bg-background border border-border rounded-lg text-sm text-slate-400 focus:outline-none cursor-not-allowed opacity-60"
          />
        </div>
        <div className="flex gap-2">
          <select disabled className="w-full bg-background border border-border rounded-lg text-xs text-slate-400 px-3 py-2 cursor-not-allowed opacity-60">
            <option>All Platforms</option>
          </select>
          <select disabled className="w-full bg-background border border-border rounded-lg text-xs text-slate-400 px-3 py-2 cursor-not-allowed opacity-60">
            <option>All Topics</option>
          </select>
        </div>
        <div>
          <select disabled className="w-full bg-background border border-border rounded-lg text-xs text-slate-400 px-3 py-2 cursor-not-allowed opacity-60">
            <option>Language: Java & Python</option>
          </select>
        </div>
      </div>

      {/* Milestone status indicator */}
      <div className="bg-surface/50 border border-dashed border-border rounded-xl p-12 text-center">
        <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 text-primary mx-auto flex items-center justify-center mb-4">
          <Terminal className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-200">Problem Library Module</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto mt-2 leading-relaxed">
          Scheduled for <span className="text-primary font-mono font-semibold">Milestone 4</span>.
          Requires PostgreSQL schema setup and topic seeds from Milestone 2 and authentication from Milestone 3.
        </p>
      </div>
    </div>
  );
}
