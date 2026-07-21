'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { UserProfile, UserRole } from '@/types';
import { Plus, Trash2, Ban, Search, Shield, MoreHorizontal, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { createUser, toggleBanUser, deleteUser } from './actions';

export default function AccountsPage() {
    const [profiles, setProfiles] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);

    // Create Form State
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<UserRole>('admin');
    const [creating, setCreating] = useState(false);
    const [createError, setCreateError] = useState('');
    const [createSuccess, setCreateSuccess] = useState(false);

    const supabase = createClient();

    const [currentUserRole, setCurrentUserRole] = useState<UserRole | null>(null);

    useEffect(() => {
        const init = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data } = await supabase.from('profiles').select('role').eq('id', user.id).single();
                if (data) setCurrentUserRole(data.role as UserRole);
            }
            fetchProfiles();
        };
        init();
    }, []);

    const fetchProfiles = async () => {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .order('created_at', { ascending: false });

        if (data) setProfiles(data as UserProfile[]);
        setLoading(false);
    };

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreating(true);
        setCreateError('');
        setCreateSuccess(false);

        try {
            const formData = new FormData();
            formData.append('email', email);
            formData.append('password', password);
            formData.append('role', role);

            // Call the server action
            // We pass null as the first argument because the action signature is (prevState, formData)
            // designed for useActionState, but we are calling it imperatively here.
            const result = await createUser(null, formData);

            if (result?.error) {
                setCreateError(result.error);
                setCreating(false);
                return;
            }

            if (result?.success) {
                setCreateSuccess(true);
                setEmail('');
                setPassword('');
                fetchProfiles();
                setTimeout(() => {
                    setShowCreateModal(false);
                    setCreateSuccess(false);
                }, 1500);
            }
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'An unexpected error occurred.';
            setCreateError(message);
        } finally {
            setCreating(false);
        }
    };

    const handleBan = async (userId: string, currentStatus: string) => {
        if (!confirm(`Are you sure you want to ${currentStatus === 'active' ? 'BAN' : 'UNBAN'} this user?`)) return;

        const res = await toggleBanUser(userId, currentStatus);
        if (!res.success) alert(res.error);
        else fetchProfiles(); // Refresh to show new status
    };

    const handleDelete = async (userId: string) => {
        if (!confirm("Are you sure you want to PERMANENTLY DELETE this user?")) return;

        const res = await deleteUser(userId);
        if (res.success) {
            setProfiles(prev => prev.filter(p => p.id !== userId));
        } else {
            alert(res.error);
        }
    };

    const filteredProfiles = profiles.filter(p =>
        p.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.role.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Accounts Management</h1>
                    <p className="text-slate-500">Manage system access and roles.</p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20"
                >
                    <Plus size={18} /> Create Account
                </button>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by email or role..."
                        className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">User</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Role</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Joined</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {loading ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-8 text-center text-slate-500">Loading accounts...</td>
                            </tr>
                        ) : filteredProfiles.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-8 text-center text-slate-500">No accounts found.</td>
                            </tr>
                        ) : (
                            filteredProfiles.map((profile) => (
                                <tr key={profile.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <Link href={`/admin/accounts/${profile.id}`} className="flex items-center gap-3 group">
                                            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                                                {profile.email.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-medium text-slate-900 group-hover:text-blue-600 transition-colors">{profile.first_name} {profile.last_name}</p>
                                                <p className="text-xs text-slate-500 group-hover:text-blue-400">{profile.email}</p>
                                            </div>
                                        </Link>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold capitalize
                                    ${profile.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                                                profile.role === 'superadmin' ? 'bg-purple-900 text-white' :
                                                    profile.role === 'lawyer' ? 'bg-amber-100 text-amber-700' :
                                                        'bg-blue-100 text-blue-700'}`}>
                                            {profile.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-xs font-bold text-green-600 flex items-center gap-1">
                                            <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> Active
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-500">
                                        {new Date(profile.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            {(currentUserRole === 'superadmin' || (currentUserRole === 'admin' && profile.role !== 'admin' && profile.role !== 'superadmin')) ? (
                                                <>
                                                    <button
                                                        onClick={() => handleBan(profile.id, profile.account_status || 'active')}
                                                        className={`p-2 rounded-lg transition-colors ${profile.account_status === 'banned' ? 'text-red-600 bg-red-100 hover:bg-red-200' : 'text-slate-400 hover:text-red-600 hover:bg-red-50'}`}
                                                        title={profile.account_status === 'banned' ? "Unban User" : "Ban User"}
                                                    >
                                                        <Ban size={16} />
                                                    </button>
                                                    {currentUserRole === 'superadmin' && (
                                                        <button
                                                            onClick={() => handleDelete(profile.id)}
                                                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                            title="Delete Account"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    )}
                                                </>
                                            ) : (
                                                <span className="text-xs text-slate-300 italic">Protected</span>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Create Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="font-bold text-lg text-slate-800">Create New Account</h3>
                            <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
                        </div>

                        <form onSubmit={handleCreateUser} className="p-6 space-y-4">
                            {createSuccess ? (
                                <div className="text-center py-8">
                                    <CheckCircle className="mx-auto text-green-500 mb-2" size={48} />
                                    <p className="text-lg font-bold text-slate-800">Account Created!</p>
                                    <p className="text-slate-500">The user can now log in.</p>
                                </div>
                            ) : (
                                <>
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-1">Email Address</label>
                                        <input
                                            type="email"
                                            required
                                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            placeholder="user@example.com"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-1">Password</label>
                                        <input
                                            type="password"
                                            required
                                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            placeholder="••••••••"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-1">Role</label>
                                        <select
                                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                            value={role}
                                            onChange={(e) => setRole(e.target.value as UserRole)}
                                        >
                                            <option value="admin">Admin</option>
                                            <option value="lawyer">Lawyer</option>
                                            <option value="recruiter">Recruiter</option>
                                        </select>
                                        <p className="text-xs text-slate-400 mt-1">
                                            {role === 'admin' && 'Full system access'}
                                            {role === 'lawyer' && 'Access to case data and marketplace'}
                                            {role === 'recruiter' && 'Access to work data and marketplace'}
                                        </p>
                                    </div>

                                    {createError && (
                                        <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
                                            {createError}
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={creating}
                                        className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                                    >
                                        {creating ? 'Creating...' : 'Create Account'}
                                    </button>
                                </>
                            )}
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}
