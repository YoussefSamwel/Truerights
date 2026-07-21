'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';
import { Users, FileText, Activity, TrendingUp, AlertTriangle, Clock, Loader2, Shield, ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthProvider';
import clsx from 'clsx';

export default function AdminDashboard() {
  const { userId, userEmail, role, displayId } = useAuth();
  const supabase = createClient();

  // Stats State
  const [stats, setStats] = useState({
    totalPlaintiffs: 0,
    onlineUsers: 0,
    pendingActions: 0,
    myAssignedCases: 0,
    completedIntakes: 0,
    totalPurchased: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!role) return;

    const fetchStats = async () => {
      setLoading(true);

      // 1. Admin/Superadmin Common Stats
      if (['admin', 'superadmin'].includes(role)) {
        const { count: pCount } = await supabase.from('plaintiffs').select('id', { count: 'exact', head: true });

        const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
        const { count: uCount } = await supabase.from('profiles').select('id', { count: 'exact', head: true }).gte('last_active_at', fiveMinAgo);

        const { count: fCount } = await supabase.from('plaintiffs').select('id', { count: 'exact', head: true })
          .in('status', ['Left Message 1', 'Left Message 2', 'Left Message 3', 'Left Message 4', 'Left Final Message']);

        setStats(prev => ({ ...prev, totalPlaintiffs: pCount || 0, onlineUsers: uCount || 0, pendingActions: fCount || 0 }));
      }

      // 2. Lawyer Specific Stats
      if (role === 'lawyer' && userId) {
        const { count: myCases } = await supabase.from('plaintiffs').select('id', { count: 'exact', head: true })
          .eq('assigned_lawyer_id', userId);
        const { count: purchased } = await supabase.from('plaintiffs').select('id', { count: 'exact', head: true })
          .eq('purchased_by_id', userId);

        setStats(prev => ({ ...prev, myAssignedCases: myCases || 0, totalPurchased: purchased || 0 }));
      }

      // 3. Recruiter Specific Stats
      if (role === 'recruiter' && userId) {
        const { count: myCases } = await supabase.from('plaintiffs').select('id', { count: 'exact', head: true })
          .eq('assigned_recruiter_id', userId);

        setStats(prev => ({ ...prev, myAssignedCases: myCases || 0 }));
      }

      setLoading(false);
    };

    fetchStats();
  }, [role, userId]);

  // Premium Section Wrapper
  const DashboardWrapper = ({ children, title, subtitle, icon: Icon }: { children: React.ReactNode; title: string; subtitle: string; icon: React.ElementType }) => (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-1000">
      <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-[#0c1222] text-white p-10 md:p-14 rounded-[3rem] shadow-2xl relative overflow-hidden group border border-white/5">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-10">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 text-[10px] font-black uppercase tracking-[0.25em] text-blue-400">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
              Session Profile: {displayId || 'Auth User'}
            </div>
            <h1 className="text-5xl md:text-6xl font-black tracking-tightest leading-tight">
              {title}
            </h1>
            <p className="text-blue-100/50 text-xl font-medium max-w-2xl leading-relaxed">
              {subtitle}
            </p>
          </div>
          <div className="hidden xl:block">
            <div className="w-28 h-28 rounded-[2.5rem] bg-gradient-to-tr from-white/10 to-transparent backdrop-blur-3xl border border-white/20 flex items-center justify-center shadow-3xl group-hover:rotate-6 group-hover:scale-110 transition-all duration-700">
              <Icon size={54} className="text-white opacity-90 drop-shadow-2xl" />
            </div>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2 opacity-50 group-hover:opacity-100 transition-opacity duration-1000" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2 opacity-50" />
      </div>
      {children}
    </div>
  );

  const StatCard = ({ title, value, label, icon: Icon, colorClass, link }: { title: string; value: string | number; label: string; icon: React.ElementType; colorClass: string; link?: string }) => (
    <Link href={link || '#'} className="group block h-full">
      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.04)] hover:shadow-[0_40px_80px_rgba(37,99,235,0.08)] hover:border-blue-200 hover:-translate-y-3 transition-all duration-700 h-full relative overflow-hidden flex flex-col justify-between">
        <div className={`absolute top-0 right-0 w-36 h-36 ${colorClass.split(' ')[0]}/5 rounded-bl-[5rem] group-hover:scale-125 transition-transform duration-1000 ease-out`} />

        <div className="relative z-10 space-y-8">
          <div className={clsx(
            "w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-500 group-hover:shadow-lg",
            colorClass.split(' ')[0].replace('text-', 'bg-') + "/10",
            colorClass.split(' ')[0]
          )}>
            <Icon size={32} strokeWidth={2.5} />
          </div>

          <div>
            <h3 className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px] mb-3 leading-none">
              {title}
            </h3>
            <div className="space-y-1">
              <p className="text-6xl font-black text-slate-900 tracking-tightest leading-none">
                {value}
              </p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">
                {label}
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 pt-8 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.15em] text-blue-600 transform transition-all duration-500 translate-x-[-10px] opacity-0 group-hover:translate-x-0 group-hover:opacity-100">
            <span>View Analytics</span>
            <TrendingUp size={12} strokeWidth={3} />
          </div>
          <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500">
            <ArrowRight size={16} strokeWidth={3} />
          </div>
        </div>
      </div>
    </Link>
  );

  if (loading) return <div className="flex items-center justify-center h-[60vh]"><Loader2 className="animate-spin text-blue-600" size={40} /></div>;

  // 1. Lawyer Dashboard View
  if (role === 'lawyer') {
    return (
      <DashboardWrapper
        title="Lawyer Workspace"
        subtitle="Manage your case portfolio, track purchases, and coordinate upcoming appointments with precision."
        icon={Shield}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <StatCard
            title="Assigned Portfolio"
            value={stats.myAssignedCases}
            label="Active Cases"
            icon={FileText}
            colorClass="text-blue-600 bg-blue-500"
            link="/admin/my-plaintiffs"
          />
          <StatCard
            title="Market Acquisitions"
            value={stats.totalPurchased}
            label="Plaintiffs Purchased"
            icon={TrendingUp}
            colorClass="text-emerald-600 bg-emerald-500"
            link="/admin/lawyer-requests"
          />
          <StatCard
            title="Next Session"
            value="Today"
            label="Check Calendar"
            icon={Clock}
            colorClass="text-indigo-600 bg-indigo-500"
            link="/admin/lawyer-schedule"
          />
        </div>
      </DashboardWrapper>
    );
  }

  // 2. Recruiter Dashboard View
  if (role === 'recruiter') {
    return (
      <DashboardWrapper
        title="Recruiter Command"
        subtitle="Monitor your worker marketplace activity and manage your assigned recruiter portfolio."
        icon={Users}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <StatCard
            title="My Candidates"
            value={stats.myAssignedCases}
            label="Assigned Workers"
            icon={Users}
            colorClass="text-blue-600 bg-blue-500"
            link="/admin/my-workers"
          />
          <StatCard
            title="Market Status"
            value="Active"
            label="Worker Marketplace"
            icon={Activity}
            colorClass="text-emerald-600 bg-emerald-500"
            link="/admin/market-workers"
          />
        </div>
      </DashboardWrapper>
    );
  }

  // 3. Admin / Superadmin Dashboard View (Default)
  return (
    <DashboardWrapper
      title="Admin Intelligence"
      subtitle="Complete operational oversight across all legal departments, user activity, and case management pipelines."
      icon={Activity}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <StatCard
          title="Global Registry"
          value={stats.totalPlaintiffs}
          label="Total Cases"
          icon={FileText}
          colorClass="text-blue-600 bg-blue-500"
          link="/admin/plaintiffs"
        />
        <StatCard
          title="Network Health"
          value={stats.onlineUsers}
          label="Online Users"
          icon={Users}
          colorClass="text-emerald-600 bg-emerald-500"
          link="/admin/accounts"
        />
        <StatCard
          title="Critical Tasks"
          value={stats.pendingActions}
          label="Pending Follow-ups"
          icon={AlertTriangle}
          colorClass="text-amber-600 bg-amber-500"
          link="/admin/follow-up"
        />
        <StatCard
          title="Ops Monitoring"
          value="Stable"
          label="System Status"
          icon={Activity}
          colorClass="text-indigo-600 bg-indigo-500"
          link="/admin/activity"
        />
      </div>
    </DashboardWrapper>
  );
}