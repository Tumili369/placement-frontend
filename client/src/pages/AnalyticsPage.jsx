import React from 'react';
import { BarChart3, TrendingUp, PieChart, Activity } from 'lucide-react';

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-primary" />
            Progress Analytics
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Data-backed metrics: Java vs. Python progress, Recharts weekly velocity, and difficulty distribution.
          </p>
        </div>
      </div>

      <div className="bg-surface/50 border border-dashed border-border rounded-xl p-12 text-center">
        <div className="w-12 h-12 rounded-xl bg-warning/10 border border-warning/20 text-warning mx-auto flex items-center justify-center mb-4">
          <TrendingUp className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-200">Recharts Progress Analytics Module</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto mt-2 leading-relaxed">
          Scheduled for <span className="text-warning font-mono font-semibold">Milestone 6</span>.
          No hardcoded graphs: all charts will query live aggregate SQL endpoints for problems solved and study hours.
        </p>
      </div>
    </div>
  );
}
