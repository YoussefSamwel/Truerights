'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Plaintiff } from '@/types';
import { ShoppingBag, Search, Briefcase, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

interface Props {
    marketType: 'w2' | '1099' | 'wc' | 'worker';
}

export default function MarketplaceTable({ marketType }: Props) {
    const [plaintiffs, setPlaintiffs] = useState<Plaintiff[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const supabase = createClient();

    useEffect(() => {
        fetchMarketplace();
    }, [marketType]);

    const fetchMarketplace = async () => {
        setLoading(true);
        let query = supabase.from('plaintiffs')
            .select('id, display_id, created_at, case_type, case_strength, listing_price, questionnaire_data, is_w2_market, is_1099_market, is_wc_market, is_worker_market')
            .order('created_at', { ascending: false });

        // Filter by market type
        if (marketType === 'w2') query = query.eq('is_w2_market', true);
        else if (marketType === '1099') query = query.eq('is_1099_market', true);
        else if (marketType === 'wc') query = query.eq('is_wc_market', true);
        else if (marketType === 'worker') query = query.eq('is_worker_market', true);

        const { data } = await query;
        if (data) setPlaintiffs(data as Plaintiff[]);
        setLoading(false);
    };

    const filteredList = plaintiffs.filter(p => {
        // Search by ID, Case Type, or Job Title (if worker)
        const term = searchTerm.toLowerCase();
        const matchesId = p.id.toLowerCase().includes(term);
        const matchesCase = p.case_type?.toLowerCase().includes(term);

        let matchesJob = false;
        if (marketType === 'worker') {
            const job = (p as any).questionnaire_data?.job_title as string;
            matchesJob = job?.toLowerCase().includes(term);
        }

        return matchesId || matchesCase || matchesJob;
    });

    const getTitle = () => {
        switch (marketType) {
            case 'w2': return 'W2 Plaintiff Marketplace';
            case '1099': return '1099 Plaintiff Marketplace';
            case 'wc': return 'Workers Comp Marketplace';
            case 'worker': return 'Workers Market';
        }
    };

    const getIcon = () => {
        if (marketType === 'worker') return <Briefcase size={24} className="text-green-600" />;
        return <ShoppingBag size={24} className="text-blue-600" />;
    };

    return (
        <div className="space-y-6">

            <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-white border border-slate-200 rounded-xl shadow-sm">
                        {getIcon()}
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">{getTitle()}</h1>
                        <p className="text-slate-500">Browse available cases and profiles.</p>
                    </div>
                </div>
            </div>

            {/* Search */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder={marketType === 'worker' ? "Search by ID or Job Title..." : "Search by ID or Case Type..."}
                        className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                        <tr>
                            <th className="px-6 py-4">ID</th>
                            <th className="px-6 py-4">Date Listed</th>
                            {marketType === 'worker' ? (
                                <>
                                    <th className="px-6 py-4">Job Title</th>
                                    <th className="px-6 py-4">Start Date</th>
                                </>
                            ) : (
                                <>
                                    <th className="px-6 py-4">Case Type</th>
                                    <th className="px-6 py-4">Case Strength</th>
                                </>
                            )}
                            <th className="px-6 py-4">Listing Price</th>
                            <th className="px-6 py-4 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {loading ? (
                            <tr><td colSpan={7} className="p-8 text-center text-slate-500">Loading marketplace...</td></tr>
                        ) : filteredList.length === 0 ? (
                            <tr><td colSpan={7} className="p-8 text-center text-slate-500">No items found in this market.</td></tr>
                        ) : (
                            filteredList.map(p => {
                                const jobTitle = (p as any).questionnaire_data?.job_title || 'N/A';
                                const startDate = (p as any).questionnaire_data?.work_start_date || '-';

                                return (
                                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4 font-mono text-xs font-bold text-slate-700">
                                            {p.display_id}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-500">
                                            {new Date(p.created_at).toLocaleDateString()}
                                        </td>

                                        {marketType === 'worker' ? (
                                            <>
                                                <td className="px-6 py-4 font-medium text-slate-800">{jobTitle}</td>
                                                <td className="px-6 py-4 text-sm text-slate-500">{startDate}</td>
                                            </>
                                        ) : (
                                            <>
                                                <td className="px-6 py-4 font-medium text-slate-800">{p.case_type}</td>
                                                <td className="px-6 py-4">
                                                    {p.case_strength ? (
                                                        <span className={`px-2 py-0.5 rounded text-xs font-bold 
                                                            ${parseInt(p.case_strength) >= 5 ? 'bg-green-100 text-green-700' :
                                                                parseInt(p.case_strength) >= 3 ? 'bg-blue-100 text-blue-700' :
                                                                    'bg-slate-100 text-slate-600'}
                                                        `}>
                                                            {p.case_strength}/6
                                                        </span>
                                                    ) : '-'}
                                                </td>
                                            </>
                                        )}

                                        <td className="px-6 py-4 font-bold text-green-600">
                                            {p.listing_price ? `$${p.listing_price.toLocaleString()}` : '-'}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Link href={`/admin/plaintiffs/${p.id}`} className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 font-bold text-xs border border-blue-200 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors">
                                                View <ArrowUpRight size={14} />
                                            </Link>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
