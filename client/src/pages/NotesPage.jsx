import React from 'react';
import { BookOpen, BookmarkCheck, FileEdit, RefreshCw } from 'lucide-react';

export default function NotesPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-primary" />
            Notes & Revision Queue
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Store initial approach, mistakes, optimized approach, time/space complexity, and revision queue.
          </p>
        </div>
      </div>

      <div className="bg-surface/50 border border-dashed border-border rounded-xl p-12 text-center">
        <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 text-primary mx-auto flex items-center justify-center mb-4">
          <BookmarkCheck className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-200">Revision & Problem Notes Module</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto mt-2 leading-relaxed">
          Scheduled for <span className="text-primary font-mono font-semibold">Milestone 7</span>.
          Includes spaced revision marking, mistake logging, and Big-O complexity records per problem.
        </p>
      </div>
    </div>
  );
}
