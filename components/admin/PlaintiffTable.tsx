'use client';

import React from 'react';
import { Plaintiff, UserRole } from '@/types';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

interface Props {
    plaintiffs: Plaintiff[];
    role: UserRole;
    loading?: boolean;
}

export default React.memo(function PlaintiffTable({ plaintiffs, role, loading }: Props) {

    const renderHeaders = () => {
        if (['admin', 'superadmin'].includes(role)) {
            return (
                <>
                    <th className="px-6 py-3 text-left">Plaintiff ID</th>
                    <th className="px-6 py-3 text-left">First Name</th>
                    <th className="px-6 py-3 text-left">Last Name</th>
                    <th className="px-6 py-3 text-left">Date</th>
                    <th className="px-6 py-3 text-left">Status</th>
                    <th className="px-6 py-3 text-left">Case Type</th>
                    <th className="px-6 py-3 text-left">Buy Status</th>
                    <th className="px-6 py-3 text-left whitespace-nowrap">Listing Price</th>
                    <th className="px-6 py-3 text-left whitespace-nowrap">Sold Price</th>
                    <th className="px-6 py-3 text-left">Completed Intake?</th>
                    <th className="px-6 py-3 text-right">Action</th>
                </>
            );
        }
        if (role === 'lawyer') {
            return (
                <>
                    <th className="px-6 py-3 text-left">Plaintiff ID</th>
                    <th className="px-6 py-3 text-left">Name</th>
                    <th className="px-6 py-3 text-left">Date Assigned</th>
                    <th className="px-6 py-3 text-left">Status</th>
                    <th className="px-6 py-3 text-left">Case Type</th>
                    <th className="px-6 py-3 text-right">Action</th>
                </>
            );
        }
        if (role === 'recruiter') {
            return (
                <>
                    <th className="px-6 py-3 text-left">Worker ID</th>
                    <th className="px-6 py-3 text-left">Name</th>
                    <th className="px-6 py-3 text-left">Role</th>
                    <th className="px-6 py-3 text-left">Status</th>
                    <th className="px-6 py-3 text-right">Action</th>
                </>
            );
        }
        return null;
    };

    const renderRow = (p: Plaintiff) => {
        const displayId = p.display_id || 'N/A';
        const date = new Date(p.created_at).toLocaleDateString();
        const name = `${p.first_name || '-'} ${p.last_name || '-'}`;


        // Admin View
        if (['admin', 'superadmin'].includes(role)) {
            return (
                <>
                    <td className="px-6 py-4 font-mono text-xs font-bold text-slate-700">{displayId}</td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-900">{p.first_name || '-'}</td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-900">{p.last_name || '-'}</td>
                    <td className="px-6 py-4 text-sm">{date}</td>
                    <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold 
                        ${p.status === 'Lead' ? 'bg-yellow-100 text-yellow-700' : 'bg-slate-100 text-slate-700'}`}>
                            {p.status}
                        </span>
                    </td>
                    <td className="px-6 py-4 text-sm">{p.case_type}</td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-500">
                        {p.sold_date ? 'Sold' : 'Available'}
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-green-600">
                        {(p as any).listing_price ? `$${(p as any).listing_price}` : '-'}
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-blue-600">
                        {(p as any).sold_price ? `$${(p as any).sold_price}` : '-'}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium">
                        <span className={`px-2 py-0.5 rounded text-xs font-bold ${p.completed_appointment ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {p.completed_appointment ? 'YES' : 'NO'}
                        </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                        <Link href={`/admin/plaintiffs/${p.id}`} className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 font-semibold text-xs border border-blue-200 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors">
                            View Profile <ArrowUpRight size={14} />
                        </Link>
                    </td>
                </>
            );
        }

        if (role === 'lawyer') {
            return (
                <>
                    <td className="px-6 py-4 font-mono text-xs">{displayId}</td>
                    <td className="px-6 py-4 text-sm font-medium">{name}</td>
                    <td className="px-6 py-4 text-sm">{p.sent_to_lawyer_date ? new Date(p.sent_to_lawyer_date).toLocaleDateString() : '-'}</td>
                    <td className="px-6 py-4">
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full text-xs font-bold">{p.status}</span>
                    </td>
                    <td className="px-6 py-4 text-sm">{p.case_type}</td>
                    <td className="px-6 py-4 text-right">
                        <Link href={`/admin/plaintiffs/${p.id}`} className="text-blue-600 hover:underline text-sm font-semibold">View Case</Link>
                    </td>
                </>
            );
        }

        if (role === 'recruiter') {
            return (
                <>
                    <td className="px-6 py-4 font-mono text-xs">{displayId}</td>
                    <td className="px-6 py-4 text-sm font-medium">{name}</td>
                    <td className="px-6 py-4 text-sm">{(p as any).questionnaire_data?.job_title || 'Worker'}</td>
                    <td className="px-6 py-4">
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full text-xs font-bold">{p.status}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                        <Link href={`/admin/plaintiffs/${p.id}`} className="text-blue-600 hover:underline text-sm font-semibold">View Worker</Link>
                    </td>
                </>
            );
        }
        return null;
    };

    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <tr>{renderHeaders()}</tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {loading ? (
                        <tr><td colSpan={11} className="p-8 text-center text-slate-500">Loading...</td></tr>
                    ) : plaintiffs.length === 0 ? (
                        <tr><td colSpan={11} className="p-8 text-center text-slate-500">No records found.</td></tr>
                    ) : (
                        plaintiffs.map(p => (
                            <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                                {renderRow(p)}
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
});
