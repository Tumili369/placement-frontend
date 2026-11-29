import React from 'react';
import { CalendarCheck, Plus, CheckCircle2, Clock } from 'lucide-react';

export default function PlannerPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <CalendarCheck className="w-6 h-6 text-primary" />
            Daily Planner & Study Sessions
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Organize daily tasks, schedule DSA sprints, and track actual study hours.
          </p>
        </div>
        <button
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-dark text-background font-semibold rounded-lg text-sm transition-colors shadow-sm"
          onClick={() => alert('Daily planner task creation will be enabled in Milestone 5.')}
        >
          <Plus className="w-4 h-4" />
          <span>New Daily Task</span>
        </button>
      </div>

      <div className="bg-surface/50 border border-dashed border-border rounded-xl p-12 text-center">
        <div className="w-12 h-12 rounded-xl bg-secondary/10 border border-secondary/20 text-secondary mx-auto flex items-center justify-center mb-4">
          <Clock className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-200">Daily Planner & Sessions Module</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto mt-2 leading-relaxed">
          Scheduled for <span className="text-secondary font-mono font-semibold">Milestone 5</span>.
          Will feature full CRUD for tasks, target duration timers, and study session logs backed by PostgreSQL.
        </p>
      </div>
    </div>
  );
}
