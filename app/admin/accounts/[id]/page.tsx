'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { UserProfile, UserRole, CaseType } from '@/types';
import { useRouter, useParams } from 'next/navigation';
import { Save, ArrowLeft, Trash2, Ban, Key, Shield } from 'lucide-react';
import Link from 'next/link';
import { toggleBanUser, deleteUser, changeUserPassword } from '../actions';

export default function AccountProfilePage() {
    const { id } = useParams();
    const router = useRouter();
    const supabase = createClient();

    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    // Form states
    const [formData, setFormData] = useState<Partial<UserProfile>>({});
    const [newPassword, setNewPassword] = useState('');

    const [currentUserRole, setCurrentUserRole] = useState<UserRole | null>(null);

    useEffect(() => {
        const init = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data } = await supabase.from('profiles').select('role').eq('id', user.id).single();
                if (data) setCurrentUserRole(data.role as UserRole);
            }
        };
        init();
        if (id) fetchProfile();
    }, [id]);

    const fetchProfile = async () => {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', id)
            .single();

        if (error) {
            setMessage('Error loading profile.');
        } else {
            setProfile(data as UserProfile);
            setFormData(data as UserProfile);
        }
        setLoading(false);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { value, checked } = e.target;
        let currentTypes = formData.interested_case_types || [];

        if (checked) {
            currentTypes = [...currentTypes, value as CaseType];
        } else {
            currentTypes = currentTypes.filter(t => t !== value);
        }
        setFormData(prev => ({ ...prev, interested_case_types: currentTypes }));
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMessage('');

        // Update Profile
        const { error } = await supabase
            .from('profiles')
            .update({
                first_name: formData.first_name,
                last_name: formData.last_name,
                phone: formData.phone,
                personal_email: formData.personal_email,
                role: formData.role,
                payment_way: formData.payment_way,
                country: formData.country,
                state: formData.state,
                county: formData.county,
                leads_per_week: formData.leads_per_week,
                company_name: formData.company_name,
                work_email: formData.work_email,
                interested_case_types: formData.interested_case_types
            })
            .eq('id', id);

        if (error) {
            setMessage('Error updating profile: ' + error.message);
        } else {
            setMessage('Profile updated successfully!');
            fetchProfile();
        }

        // Update Password if provided (superadmin only, via server action)
        if (newPassword && currentUserRole === 'superadmin') {
            const pwResult = await changeUserPassword(id as string, newPassword);
            if (pwResult.success) {
                setNewPassword('');
                setMessage(prev => prev ? prev + ' Password updated.' : 'Password updated successfully!');
            } else {
                setMessage(prev => prev ? prev + ` Password error: ${pwResult.error}` : `Password error: ${pwResult.error}`);
            }
        }

        setSaving(false);
    };

    const handleBan = async () => {
        if (!profile) return;
        const action = profile.account_status === 'banned' ? 'Unban' : 'Ban';
        if (!confirm(`Are you sure you want to ${action} this user?`)) return;

        const res = await toggleBanUser(profile.id, profile.account_status || 'active');
        if (!res.success) {
            setMessage(`Error: ${res.error}`);
        } else {
            setMessage(`User ${action}ned successfully.`);
            fetchProfile();
        }
    };

    const handleDelete = async () => {
        if (!profile) return;
        if (!confirm("Are you sure you want to PERMANENTLY DELETE this user? This is irreversible.")) return;

        const res = await deleteUser(profile.id);
        if (res.success) {
            router.push('/admin/accounts');
        } else {
            setMessage('Error deleting user: ' + (res.error || 'Unknown error'));
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading profile...</div>;
    if (!profile) return <div className="p-8 text-center text-slate-500">Profile not found.</div>;

    return (
        <div className="max-w-4xl mx-auto space-y-6">

            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/admin/accounts" className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors">
                        <ArrowLeft size={20} />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">
                            {formData.first_name} {formData.last_name || 'Profile'}
                        </h1>
                        <p className="text-slate-500 text-sm flex items-center gap-2">
                            ID: <span className="font-mono bg-slate-100 px-1 rounded">{profile.display_id}</span>
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {currentUserRole === 'superadmin' && (
                        <>
                            <button
                                onClick={handleBan}
                                className="flex items-center gap-2 px-3 py-2 text-orange-600 hover:bg-orange-50 rounded-lg font-medium transition-colors border border-transparent hover:border-orange-100"
                            >
                                <Ban size={18} /> {profile.account_status === 'banned' ? 'Unban' : 'Ban'}
                            </button>
                            <button
                                onClick={handleDelete}
                                className="flex items-center gap-2 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg font-medium transition-colors border border-transparent hover:border-red-100"
                            >
                                <Trash2 size={18} /> Delete
                            </button>
                        </>
                    )}
                </div>
            </div>

            {message && (
                <div className={`p-4 rounded-lg border ${message.includes('Error') ? 'bg-red-50 text-red-700 border-red-100' : 'bg-green-50 text-green-700 border-green-100'}`}>
                    {message}
                </div>
            )}

            <form onSubmit={handleSave} className="space-y-6">

                {/* 1. Account Info */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <Shield size={20} className="text-blue-600" /> Account Settings
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">System Email (Login)</label>
                            <input
                                type="email"
                                disabled
                                value={profile.email}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 text-slate-500 cursor-not-allowed"
                            />
                        </div>
                        {currentUserRole === 'superadmin' && (
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Set New Password</label>
                                <div className="relative">
                                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                    <input
                                        type="password"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        placeholder="Enter to change..."
                                        className="w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>
                        )}
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Role</label>
                            <select
                                name="role"
                                value={formData.role}
                                onChange={handleChange}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                            >
                                <option value="admin">Admin</option>
                                <option value="lawyer">Lawyer</option>
                                <option value="recruiter">Recruiter</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* 2. Personal Info */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Personal Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">First Name</label>
                            <input type="text" name="first_name" value={formData.first_name || ''} onChange={handleChange} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Last Name</label>
                            <input type="text" name="last_name" value={formData.last_name || ''} onChange={handleChange} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Personal Email</label>
                            <input type="email" name="personal_email" value={formData.personal_email || ''} onChange={handleChange} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Phone Number</label>
                            <input type="tel" name="phone" value={formData.phone || ''} onChange={handleChange} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                    </div>
                </div>

                {/* 3. Location & Business Details */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Location & Business Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Company Name</label>
                            <input type="text" name="company_name" value={formData.company_name || ''} onChange={handleChange} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Payment Method</label>
                            <input type="text" name="payment_way" value={formData.payment_way || ''} onChange={handleChange} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="e.g. PayPal, Wire, Stripe" />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Country</label>
                            <input type="text" name="country" value={formData.country || ''} onChange={handleChange} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">State</label>
                            <input type="text" name="state" value={formData.state || ''} onChange={handleChange} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">County</label>
                            <input type="text" name="county" value={formData.county || ''} onChange={handleChange} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Leads Per Week</label>
                            <input type="number" name="leads_per_week" value={formData.leads_per_week || ''} onChange={handleChange} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Work Email</label>
                            <input type="email" name="work_email" value={formData.work_email || ''} onChange={handleChange} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                    </div>
                </div>

                {/* 4. Interests */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Interested Case Types</h3>
                    <div className="space-y-2">
                        {['Wrongful Termination', 'Workers Comp', 'Wage and Hour', 'Sexual Harassment', 'Discrimination'].map((type) => (
                            <label key={type} className="flex items-center gap-3 p-3 border border-slate-100 rounded-lg hover:bg-slate-50 cursor-pointer">
                                <input
                                    type="checkbox"
                                    value={type}
                                    checked={formData.interested_case_types?.includes(type as CaseType)}
                                    onChange={handleCheckboxChange}
                                    className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                                />
                                <span className="text-slate-700 font-medium">{type}</span>
                            </label>
                        ))}
                    </div>
                </div>

                <div className="flex justify-end pt-4">
                    <button
                        type="submit"
                        disabled={saving}
                        className="bg-blue-600 text-white px-8 py-3 rounded-lg font-bold text-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20 disabled:opacity-70 flex items-center gap-2"
                    >
                        <Save size={20} />
                        {saving ? 'Saving...' : 'Save Profile'}
                    </button>
                </div>

            </form>
        </div>
    );
}
