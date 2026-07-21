'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { CheckCircle, XCircle, Clock, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface LawyerRequestRow {
    id: string;
    created_at: string;
    status: 'pending' | 'approved' | 'rejected';
    message?: string;
    lawyer_id: string;
    plaintiff_id: string;
    // Resolved from separate queries
    lawyer_name?: string;
    lawyer_email?: string;
    lawyer_company?: string;
    plaintiff_display_id?: string;
    plaintiff_case_type?: string;
    plaintiff_price?: number;
    plaintiff_name?: string;
    plaintiff_evaluation?: string;
}

export default function LawyerRequestsPage() {
    const [requests, setRequests] = useState<LawyerRequestRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [queryError, setQueryError] = useState<string | null>(null);
    const supabase = createClient();

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        setLoading(true);
        setQueryError(null);

        // Step 1: Fetch raw lawyer_requests (no joins)
        const { data: rawRequests, error } = await supabase
            .from('lawyer_requests')
            .select('id, created_at, status, message, lawyer_id, plaintiff_id')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('[LawyerRequests] Error:', error);
            setQueryError(`Error ${error.code}: ${error.message}`);
            setLoading(false);
            return;
        }

        if (!rawRequests || rawRequests.length === 0) {
            setRequests([]);
            setLoading(false);
            return;
        }

        // Step 2: Get unique lawyer & plaintiff IDs
        const lawyerIds = [...new Set(rawRequests.map((r: any) => r.lawyer_id))];
        const plaintiffIds = [...new Set(rawRequests.map((r: any) => r.plaintiff_id))];

        // Step 3: Fetch lawyer profiles
        const { data: lawyers } = await supabase
            .from('profiles')
            .select('id, first_name, last_name, email, company_name')
            .in('id', lawyerIds);

        // Step 4: Fetch plaintiff info
        const { data: plaintiffs } = await supabase
            .from('plaintiffs')
            .select('id, display_id, case_type, listing_price, first_name, last_name, plaintiff_evaluation')
            .in('id', plaintiffIds);

        // Step 5: Build lookup maps
        const lawyerMap = new Map<string, any>();
        lawyers?.forEach((l: any) => lawyerMap.set(l.id, l));

        const plaintiffMap = new Map<string, any>();
        plaintiffs?.forEach((p: any) => plaintiffMap.set(p.id, p));

        // Step 6: Combine
        const combined: LawyerRequestRow[] = rawRequests.map((r: any) => {
            const lawyer = lawyerMap.get(r.lawyer_id);
            const plaintiff = plaintiffMap.get(r.plaintiff_id);
            return {
                ...r,
                lawyer_name: lawyer ? `${lawyer.first_name || ''} ${lawyer.last_name || ''}`.trim() : 'Unknown',
                lawyer_email: lawyer?.email || '',
                lawyer_company: lawyer?.company_name || '',
                plaintiff_display_id: plaintiff?.display_id || '',
                plaintiff_case_type: plaintiff?.case_type || '',
                plaintiff_price: plaintiff?.listing_price,
                plaintiff_name: plaintiff ? `${plaintiff.first_name || ''} ${plaintiff.last_name || ''}`.trim() || 'N/A' : 'N/A',
                plaintiff_evaluation: plaintiff?.plaintiff_evaluation || 'N/A',
            };
        });

        setRequests(combined);
        setLoading(false);
    };

    const handleAction = async (req: LawyerRequestRow, newStatus: 'approved' | 'rejected') => {
        // Update request status
        const { error } = await supabase
            .from('lawyer_requests')
            .update({ status: newStatus })
            .eq('id', req.id);

        if (error) {
            alert('Error updating status');
            return;
        }

        // If approved, assign plaintiff to this lawyer
        if (newStatus === 'approved') {
            const { error: assignError } = await supabase
                .from('plaintiffs')
                .update({
                    assigned_lawyer_id: req.lawyer_id,
                    purchased_by_id: req.lawyer_id,
                    status: 'Sold',
                    sold_date: new Date().toISOString(),
                })
                .eq('id', req.plaintiff_id);

            if (assignError) {
                alert('Request approved but failed to assign plaintiff: ' + assignError.message);
            }
        }

        fetchRequests();
    };

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold text-slate-800">Lawyer Buy Requests</h1>

            {queryError && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700">
                    <p className="font-bold">Query Error</p>
                    <p className="text-sm mt-1">{queryError}</p>
                    <button onClick={fetchRequests} className="mt-2 px-3 py-1 bg-red-100 text-red-700 rounded font-bold text-sm hover:bg-red-200">Retry</button>
                </div>
            )}

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                        <tr>
                            <th className="px-6 py-4">Date</th>
                            <th className="px-6 py-4">Lawyer / Firm</th>
                            <th className="px-6 py-4">Plaintiff</th>
                            <th className="px-6 py-4">Case</th>
                            <th className="px-6 py-4">Strength</th>
                            <th className="px-6 py-4">Price</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {loading ? (
                            <tr><td colSpan={8} className="p-8 text-center text-slate-500">Loading requests...</td></tr>
                        ) : requests.length === 0 ? (
                            <tr><td colSpan={8} className="p-8 text-center text-slate-500">No requests found.</td></tr>
                        ) : (
                            requests.map(req => (
                                <tr key={req.id} className="hover:bg-slate-50/50">
                                    <td className="px-6 py-4 text-sm text-slate-600">
                                        {new Date(req.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="font-bold text-slate-800">{req.lawyer_name}</div>
                                        <div className="text-xs text-slate-500">{req.lawyer_company}</div>
                                        <div className="text-xs text-slate-400">{req.lawyer_email}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm font-bold text-slate-800">{req.plaintiff_name}</div>
                                        <div className="text-xs font-mono text-slate-500">{req.plaintiff_display_id}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm font-medium text-slate-800">{req.plaintiff_case_type}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${req.plaintiff_evaluation && req.plaintiff_evaluation !== 'N/A' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'}`}>
                                            {req.plaintiff_evaluation}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-bold text-green-600">
                                        {req.plaintiff_price ? `$${req.plaintiff_price.toLocaleString()}` : '-'}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold flex items-center gap-1 w-fit
                                            ${req.status === 'approved' ? 'bg-green-100 text-green-700' :
                                                req.status === 'rejected' ? 'bg-red-100 text-red-700' :
                                                    'bg-yellow-100 text-yellow-700'}`}>
                                            {req.status === 'approved' && <CheckCircle size={12} />}
                                            {req.status === 'rejected' && <XCircle size={12} />}
                                            {req.status === 'pending' && <Clock size={12} />}
                                            {req.status.toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        {req.status === 'pending' ? (
                                            <div className="flex justify-end items-center gap-3">
                                                <button
                                                    onClick={() => handleAction(req, 'approved')}
                                                    className="group flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-full font-black text-[10px] uppercase tracking-widest hover:bg-emerald-600 hover:text-white transition-all shadow-sm hover:shadow-emerald-200 active:scale-95"
                                                >
                                                    <CheckCircle size={14} className="group-hover:scale-110 transition-transform" />
                                                    <span>Approve</span>
                                                </button>
                                                <button
                                                    onClick={() => handleAction(req, 'rejected')}
                                                    className="group flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-full font-black text-[10px] uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all shadow-sm hover:shadow-red-200 active:scale-95"
                                                >
                                                    <XCircle size={14} className="group-hover:scale-110 transition-transform" />
                                                    <span>Reject</span>
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex justify-end">
                                                <Link
                                                    href={`/admin/plaintiffs/${req.plaintiff_id}`}
                                                    className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-full font-black text-[10px] uppercase tracking-widest hover:bg-blue-600 transition-all shadow-lg active:scale-95"
                                                >
                                                    <span>View Case</span>
                                                    <ArrowRight size={14} />
                                                </Link>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
