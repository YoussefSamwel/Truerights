'use client';

import { Plaintiff, UserRole, UserProfile } from '@/types';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { ShoppingBag, Users, Briefcase, Gavel, CheckCircle, AlertCircle } from 'lucide-react';

interface Props {
    plaintiff: Plaintiff;
    role: UserRole;
}

export default function MarketplaceDataForm({ plaintiff, role }: Props) {
    const [data, setData] = useState(plaintiff);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    // Lists for assignment
    const [lawyers, setLawyers] = useState<UserProfile[]>([]);
    const [recruiters, setRecruiters] = useState<UserProfile[]>([]);
    const [loadingLists, setLoadingLists] = useState(true);

    const canEdit = ['admin', 'superadmin'].includes(role);
    const supabase = createClient();

    useEffect(() => {
        fetchLists();
    }, []);

    const fetchLists = async () => {
        const { data: profiles } = await supabase
            .from('profiles')
            .select('*')
            .in('role', ['lawyer', 'recruiter']);

        if (profiles) {
            setLawyers((profiles as UserProfile[]).filter(p => p.role === 'lawyer'));
            setRecruiters((profiles as UserProfile[]).filter(p => p.role === 'recruiter'));
        }
        setLoadingLists(false);
    };

    const handleToggleMarket = async (field: keyof Plaintiff, currentValue: boolean | undefined) => {
        if (!canEdit) return;
        setSaving(true);
        const newValue = !currentValue;

        const { error } = await supabase
            .from('plaintiffs')
            .update({ [field]: newValue })
            .eq('id', plaintiff.id);

        if (error) {
            setMessage('Error: ' + error.message);
        } else {
            setData(prev => ({ ...prev, [field]: newValue }));
            setMessage(`Marketplace updated.`);
            setTimeout(() => setMessage(''), 3000);
        }
        setSaving(false);
    };

    const handleAssign = async (field: 'assigned_lawyer_id' | 'assigned_recruiter_id', id: string) => {
        // Draft says "Post to Lawyer" means assigning/sending.
        if (!canEdit) return;
        setSaving(true);

        const updates: any = { [field]: id };
        if (field === 'assigned_lawyer_id') {
            updates.sent_to_lawyer_date = new Date().toISOString();
            updates.status = 'Sent to Prospective Buyer'; // Update status as per draft flow
        }

        const { error } = await supabase
            .from('plaintiffs')
            .update(updates)
            .eq('id', plaintiff.id);

        if (error) {
            setMessage('Error: ' + error.message);
        } else {
            setData(prev => ({ ...prev, ...updates }));
            setMessage('Assignment updated successfully.');
        }
        setSaving(false);
    };

    if (!canEdit) {
        return <div className="p-8 text-center text-slate-500">You do not have permission to manage marketplace settings.</div>;
    }

    return (
        <div className="space-y-8 max-w-5xl">

            {message && (
                <div className={`p-4 rounded-lg flex items-center gap-2 ${message.includes('Error') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
                    {message.includes('Error') ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
                    {message}
                </div>
            )}

            {/* 1. Marketplaces (Toggle Buttons) */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                    <ShoppingBag size={20} className="text-blue-600" /> Marketplace Visibility
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

                    <button
                        onClick={() => handleToggleMarket('is_w2_market', data.is_w2_market)}
                        disabled={saving}
                        className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-3 hover:shadow-md
                            ${data.is_w2_market ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-blue-200'}`}
                    >
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${data.is_w2_market ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                            <ShoppingBag size={24} />
                        </div>
                        <div className="text-center">
                            <h4 className={`font-bold ${data.is_w2_market ? 'text-blue-800' : 'text-slate-600'}`}>W2 Market</h4>
                            <p className="text-xs text-slate-400 mt-1">{data.is_w2_market ? 'Listed' : 'Not Listed'}</p>
                        </div>
                    </button>

                    <button
                        onClick={() => handleToggleMarket('is_1099_market', data.is_1099_market)}
                        disabled={saving}
                        className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-3 hover:shadow-md
                            ${data.is_1099_market ? 'border-amber-500 bg-amber-50' : 'border-slate-200 hover:border-amber-200'}`}
                    >
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${data.is_1099_market ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                            <ShoppingBag size={24} />
                        </div>
                        <div className="text-center">
                            <h4 className={`font-bold ${data.is_1099_market ? 'text-amber-800' : 'text-slate-600'}`}>1099 Market</h4>
                            <p className="text-xs text-slate-400 mt-1">{data.is_1099_market ? 'Listed' : 'Not Listed'}</p>
                        </div>
                    </button>

                    <button
                        onClick={() => handleToggleMarket('is_wc_market', data.is_wc_market)}
                        disabled={saving}
                        className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-3 hover:shadow-md
                            ${data.is_wc_market ? 'border-red-500 bg-red-50' : 'border-slate-200 hover:border-red-200'}`}
                    >
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${data.is_wc_market ? 'bg-red-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                            <ShoppingBag size={24} />
                        </div>
                        <div className="text-center">
                            <h4 className={`font-bold ${data.is_wc_market ? 'text-red-800' : 'text-slate-600'}`}>WC Market</h4>
                            <p className="text-xs text-slate-400 mt-1">{data.is_wc_market ? 'Listed' : 'Not Listed'}</p>
                        </div>
                    </button>

                    <button
                        onClick={() => handleToggleMarket('is_worker_market', data.is_worker_market)}
                        disabled={saving}
                        className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-3 hover:shadow-md
                            ${data.is_worker_market ? 'border-green-500 bg-green-50' : 'border-slate-200 hover:border-green-200'}`}
                    >
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${data.is_worker_market ? 'bg-green-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                            <Briefcase size={24} />
                        </div>
                        <div className="text-center">
                            <h4 className={`font-bold ${data.is_worker_market ? 'text-green-800' : 'text-slate-600'}`}>Worker Market</h4>
                            <p className="text-xs text-slate-400 mt-1">{data.is_worker_market ? 'Listed' : 'Not Listed'}</p>
                        </div>
                    </button>

                </div>
            </div>

            {/* 2. Direct Assignment */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Lawyer Assignment */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <Gavel size={20} className="text-slate-600" /> Post to Lawyer
                    </h3>
                    <p className="text-sm text-slate-500 mb-4">Assign this case directly to a lawyer.</p>

                    {loadingLists ? <p className="text-sm text-slate-400">Loading lawyers...</p> : (
                        <div className="space-y-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                            {lawyers.map(lawyer => (
                                <button
                                    key={lawyer.id}
                                    onClick={() => handleAssign('assigned_lawyer_id', lawyer.id)}
                                    disabled={saving || data.assigned_lawyer_id === lawyer.id}
                                    className={`w-full flex items-center justify-between p-3 rounded-lg border text-left transition-all
                                        ${data.assigned_lawyer_id === lawyer.id
                                            ? 'bg-blue-50 border-blue-200 ring-1 ring-blue-500'
                                            : 'hover:bg-slate-50 border-slate-200'}`}
                                >
                                    <div>
                                        <p className="font-bold text-slate-800 text-sm">{lawyer.first_name} {lawyer.last_name}</p>
                                        <p className="text-xs text-slate-500">{lawyer.email}</p>
                                    </div>
                                    {data.assigned_lawyer_id === lawyer.id && <CheckCircle size={16} className="text-blue-600" />}
                                </button>
                            ))}
                            {lawyers.length === 0 && <p className="text-sm text-slate-400 italic">No lawyers found.</p>}
                        </div>
                    )}
                </div>

                {/* Recruiter Assignment */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <Briefcase size={20} className="text-slate-600" /> Post to Recruiter
                    </h3>
                    <p className="text-sm text-slate-500 mb-4">Assign to a recruiter (for workers).</p>

                    {loadingLists ? <p className="text-sm text-slate-400">Loading recruiters...</p> : (
                        <div className="space-y-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                            {recruiters.map(recruiter => (
                                <button
                                    key={recruiter.id}
                                    onClick={() => handleAssign('assigned_recruiter_id', recruiter.id)}
                                    disabled={saving || data.assigned_recruiter_id === recruiter.id}
                                    className={`w-full flex items-center justify-between p-3 rounded-lg border text-left transition-all
                                        ${data.assigned_recruiter_id === recruiter.id
                                            ? 'bg-blue-50 border-blue-200 ring-1 ring-blue-500'
                                            : 'hover:bg-slate-50 border-slate-200'}`}
                                >
                                    <div>
                                        <p className="font-bold text-slate-800 text-sm">{recruiter.first_name} {recruiter.last_name}</p>
                                        <p className="text-xs text-slate-500">{recruiter.email}</p>
                                    </div>
                                    {data.assigned_recruiter_id === recruiter.id && <CheckCircle size={16} className="text-blue-600" />}
                                </button>
                            ))}
                            {recruiters.length === 0 && <p className="text-sm text-slate-400 italic">No recruiters found.</p>}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}
