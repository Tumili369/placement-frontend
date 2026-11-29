import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Code2,
  CalendarCheck,
  BarChart3,
  BookOpen,
  Settings,
  Menu,
  X,
  Activity,
  Terminal,
  ShieldCheck,
  ChevronRight,
  LogOut,
  User
} from 'lucide-react';
import { checkApiHealth } from '../services/api';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Problem Library', path: '/problems', icon: Code2 },
  { name: 'Daily Planner', path: '/planner', icon: CalendarCheck },
  { name: 'Analytics', path: '/analytics', icon: BarChart3 },
  { name: 'Notes & Revision', path: '/notes', icon: BookOpen },
  { name: 'Settings', path: '/settings', icon: Settings },
];

export default function DashboardLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [apiStatus, setApiStatus] = useState({ status: 'checking', message: 'Checking backend...' });
  const location = useLocation();
  const { user, logout } = useAuth();

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  const getInitials = (name) => {
    if (!name) return 'PO';
    return name
      .split(' ')
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  useEffect(() => {
    let isMounted = true;
    const verifyBackend = async () => {
      const res = await checkApiHealth();
      if (isMounted) {
        if (res.success) {
          const dbMsg = res.data?.database === 'connected' ? 'PostgreSQL Active' : 'DB Reconnecting';
          setApiStatus({ status: 'online', message: dbMsg });
        } else {
          setApiStatus({ status: 'offline', message: 'Backend Offline' });
        }
      }
    };

    verifyBackend();
    const interval = setInterval(verifyBackend, 15000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="flex h-screen bg-background text-slate-100 overflow-hidden">
      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-surface border-r border-border flex flex-col transition-transform duration-300 ease-in-out ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="p-5 border-b border-border flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center text-primary font-mono font-bold text-lg">
              <Terminal className="w-5 h-5 text-primary" />
            </div>
            <div>
              <div className="font-bold text-base tracking-wide flex items-center gap-1.5 font-mono">
                <span>PLACEMENT</span>
                <span className="text-primary">OS</span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium tracking-tight">Command Center</p>
            </div>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="p-1 rounded-md text-slate-400 hover:text-white lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 font-mono">
            Navigation
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary/10 text-primary border border-primary/20 font-semibold'
                      : 'text-slate-400 hover:bg-surface-hover hover:text-slate-200'
                  }`
                }
              >
                <div className="flex items-center space-x-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-primary' : 'text-slate-400'}`} />
                  <span>{item.name}</span>
                </div>
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-primary" />}
              </NavLink>
            );
          })}
        </nav>

        {/* Authenticated User & Logout Action */}
        <div className="p-3 border-t border-border bg-surface/80">
          <div className="flex items-center justify-between p-2 rounded-lg bg-background border border-border/80">
            <div className="flex items-center space-x-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center font-mono text-xs font-bold text-primary shrink-0">
                {getInitials(user?.name)}
              </div>
              <div className="min-w-0 truncate">
                <p className="text-xs font-semibold text-slate-200 truncate">{user?.name || 'Developer'}</p>
                <p className="text-[10px] text-slate-400 font-mono truncate">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={logout}
              title="Sign Out"
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-md transition-colors shrink-0 ml-1"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-2.5 px-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  apiStatus.status === 'online' ? 'bg-primary' : 'bg-warning animate-ping'
                }`}
              />
              <span className="text-[10px] font-mono text-slate-400">{apiStatus.message}</span>
            </div>
            <span className="text-[10px] font-mono text-slate-500">v1.0.0</span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Navbar */}
        <header className="h-16 bg-surface/80 backdrop-blur-md border-b border-border flex items-center justify-between px-4 sm:px-6 z-20">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-surface-hover lg:hidden"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:block">
              <span className="text-xs font-mono text-slate-400">ACTIVE SESSION:</span>
              <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-mono bg-primary/10 text-primary border border-primary/20">
                Placement OS • Milestone 3
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-mono text-slate-300">{formattedDate}</p>
              <p className="text-[10px] text-slate-400">Placement Prep Mode</p>
            </div>
            <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center font-mono text-xs font-bold text-primary">
              {getInitials(user?.name)}
            </div>
          </div>
        </header>

        {/* Main Routed Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-background">
          <div className="max-w-7xl mx-auto">
            <Outlet context={{ apiStatus, user }} />
          </div>
        </main>
      </div>
    </div>
  );
}
