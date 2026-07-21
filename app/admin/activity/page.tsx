'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { UserProfile } from '@/types';
import { Clock, User, Circle } from 'lucide-react';
import { useAuth } from '@/context/AuthProvider';
import { useActivityTracker } from '@/lib/hooks/useActivityTracker';

export default function ActivityPage() {
    const { userId } = useAuth();
    useActivityTracker(userId);

    const [users, setUsers] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        fetchActivity();
        const interval = setInterval(fetchActivity, 60000);
        return () => clearInterval(interval);
    }, []);

    const fetchActivity = async () => {
        const { data } = await supabase
            .from('profiles')
            .select('id, display_id, email, first_name, last_name, role, status, last_active_at')
            .order('last_active_at', { ascending: false });

        if (data) setUsers(data as UserProfile[]);
        setLoading(false);
    };

    const isOnline = (dateStr?: string) => {
        if (!dateStr) return false;
        const diff = Date.now() - new Date(dateStr).getTime();
        return diff < 5 * 60 * 1000; // 5 minutes threshold
    };

    return (
        <div className="p-8 space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">User Activity</h1>
                    <p className="text-slate-500">Monitor user status and last active times.</p>
                </div>
                <div className="flex gap-4">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Circle size={10} className="fill-emerald-500 text-emerald-500" /> Online
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Circle size={10} className="fill-slate-300 text-slate-300" /> Offline
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="text-center py-12 text-slate-500">Loading activity data...</div>
            ) : (
                <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="p-4 font-bold text-slate-600">User</th>
                                <th className="p-4 font-bold text-slate-600">Role</th>
                                <th className="p-4 font-bold text-slate-600">Status</th>
                                <th className="p-4 font-bold text-slate-600">Last Active</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {users.map(user => {
                                const online = isOnline(user.last_active_at);
                                return (
                                    <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 font-bold">
                                                    {user.first_name?.[0] || user.email[0]}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-slate-800">{user.first_name || 'Unknown'} {user.last_name || ''}</div>
                                                    <div className="text-xs text-slate-500">{user.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-bold capitalize ${user.role === 'admin' || user.role === 'superadmin' ? 'bg-purple-100 text-purple-700' : user.role === 'lawyer' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <span className={`flex items-center gap-2 text-sm font-bold ${online ? 'text-emerald-600' : 'text-slate-400'}`}>
                                                <Circle size={10} className={online ? 'fill-emerald-500' : 'fill-slate-300'} />
                                                {online ? 'Online' : 'Offline'}
                                            </span>
                                        </td>
                                        <td className="p-4 text-slate-500 text-sm font-medium">
                                            <div className="flex items-center gap-2">
                                                <Clock size={14} />
                                                {user.last_active_at ? new Date(user.last_active_at).toLocaleString() : 'Never'}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
