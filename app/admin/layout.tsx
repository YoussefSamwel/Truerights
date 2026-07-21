'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  Users, FileText, Calendar, CheckSquare, LogOut,
  LayoutDashboard, ShoppingBag, Briefcase, Gavel, Loader2,
  Activity
} from 'lucide-react';
import clsx from 'clsx';
import Logo from '@/components/Logo';
import { AlarmProvider } from '@/context/AlarmContext';
import { AuthProvider, useAuth } from '@/context/AuthProvider';
import React from 'react';

function AdminLayoutInner({ children }: { children: React.ReactNode }) {
  const { userId, role, displayId, loading } = useAuth();

  const supabase = createClient();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !userId) {
      router.replace('/login');
    }
    if (!loading && userId && !role) {
      supabase.auth.signOut();
      router.replace('/login');
    }
  }, [loading, userId, role]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace('/login');
  };

  const menuItems = React.useMemo(() => {
    if (role === 'admin' || role === 'superadmin') {
      return [
        { name: 'Accounts', href: '/admin/accounts', icon: Users },
        { name: 'Plaintiffs', href: '/admin/plaintiffs', icon: FileText },
        { name: "Appointments", href: '/admin/appointments', icon: Calendar },
        { name: "Follow-up", href: '/admin/follow-up', icon: CheckSquare },
        { name: 'Lawyer Appointments', href: '/admin/lawyer-appointments', icon: Gavel },
        { name: 'Lawyer Requests', href: '/admin/lawyer-requests', icon: ShoppingBag },
        { name: 'User Activity', href: '/admin/activity', icon: Activity },
        { name: 'W2 Marketplace', href: '/admin/market-w2', icon: ShoppingBag },
        { name: '1099 Marketplace', href: '/admin/market-1099', icon: ShoppingBag },
        { name: 'WC Marketplace', href: '/admin/market-wc', icon: ShoppingBag },
        { name: 'Workers Market', href: '/admin/market-workers', icon: Users },
      ];
    }

    if (role === 'lawyer') {
      return [
        { name: 'W2 Marketplace', href: '/admin/market-w2', icon: ShoppingBag },
        { name: '1099 Marketplace', href: '/admin/market-1099', icon: ShoppingBag },
        { name: 'WC Marketplace', href: '/admin/market-wc', icon: ShoppingBag },
        { name: 'My Plaintiffs', href: '/admin/my-plaintiffs', icon: Users },
        { name: 'Appointments', href: '/admin/lawyer-schedule', icon: Calendar },
      ];
    }

    if (role === 'recruiter') {
      return [
        { name: 'Workers Market', href: '/admin/market-workers', icon: Users },
        { name: 'My Workers', href: '/admin/my-workers', icon: Briefcase },
      ];
    }

    return [];
  }, [role]);

  if (loading) {
    return (
      <div className="h-screen w-full bg-slate-900 flex flex-col items-center justify-center text-white">
        <Loader2 className="animate-spin text-blue-500 mb-4" size={48} />
        <h2 className="text-xl font-bold">Initializing Secure Environment...</h2>
        <p className="text-slate-400 text-sm mt-2">Verifying Credentials &amp; Permissions</p>
      </div>
    );
  }

  return (
    <AlarmProvider role={role}>
      <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
        {/* DESKTOP SIDEBAR */}
        <aside className="w-[280px] bg-slate-900 text-white flex flex-col shadow-2xl flex-shrink-0 z-20">
          {/* Brand */}
          <div className="h-24 flex items-center px-8 border-b border-slate-800/50 bg-slate-900/50 backdrop-blur-sm">
            <Logo
              href="/admin"
              tone="inverse"
              size={36}
              tagline="Legal CRM"
              wordmarkClassName="text-xl"
            />
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-8 space-y-1.5 overflow-y-auto custom-scrollbar">
            <p className="px-4 text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Main Menu</p>
            {menuItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={clsx(
                    "flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 group relative overflow-hidden",
                    isActive
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20 font-semibold"
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  )}
                >
                  <item.icon size={20} className={clsx("transition-transform group-hover:scale-110", isActive && "text-white")} />
                  <span className="relative z-10">{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* User Profile Footer */}
          <div className="p-6 border-t border-slate-800 bg-slate-900/50">
            <div className="bg-slate-800/50 rounded-xl p-4 mb-4 border border-slate-700/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center font-bold text-sm shadow-inner">
                  {role?.charAt(0).toUpperCase()}
                </div>
                <div className="overflow-hidden">
                  <p className="text-xs font-bold capitalize text-white truncate">{role}</p>
                  {displayId && <p className="text-[10px] text-slate-400 font-mono mt-0.5">{displayId}</p>}
                </div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 text-red-400 hover:text-white px-4 py-3 text-sm font-semibold hover:bg-red-500/10 rounded-xl transition-colors border border-transparent hover:border-red-500/20"
            >
              <LogOut size={16} />
              Sign Out
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT AREA */}
        <div className="flex-1 flex flex-col h-screen overflow-hidden bg-slate-50">

          {/* Top Header */}
          <header className="h-24 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-10 z-10">
            <div className="space-y-1">
              <h2 className="text-2xl font-black text-slate-800 tracking-tight capitalize">
                {(() => {
                  const segments = pathname.split('/').filter(Boolean);
                  const last = segments[segments.length - 1] || '';
                  // If last segment looks like a UUID, use the parent segment
                  const isUuid = /^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i.test(last);
                  const display = isUuid ? segments[segments.length - 2] || 'Dashboard' : last;
                  return display.replace(/-/g, ' ') || 'Dashboard';
                })()}
              </h2>
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                System Active • {role}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="px-4 py-2 bg-slate-50 rounded-xl border border-slate-100 text-xs font-bold text-slate-500">
                {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </div>
            </div>
          </header>

          {/* Scrollable Content */}
          <main className="flex-1 overflow-auto p-8 relative">
            <div className={`mx-auto space-y-8 ${pathname === '/admin/plaintiffs' ? 'max-w-[95%]' : 'max-w-7xl'}`}>
              {children}
            </div>
          </main>

        </div>
      </div>
    </AlarmProvider>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AdminLayoutInner>{children}</AdminLayoutInner>
    </AuthProvider>
  );
}
