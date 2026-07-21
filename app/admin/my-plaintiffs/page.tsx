'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Plaintiff, UserRole } from '@/types';
import { useAuth } from '@/context/AuthProvider';
import PlaintiffTable from '@/components/admin/PlaintiffTable';

export default function MyPlaintiffsPage() {
    const { userId, role: authRole } = useAuth();
    const [plaintiffs, setPlaintiffs] = useState<Plaintiff[]>([]);
    const [loading, setLoading] = useState(true);
    const role = (authRole || 'admin') as UserRole;

    const supabase = createClient();

    useEffect(() => {
        if (!userId) return;
        fetchPlaintiffs(userId, role);
    }, [userId, role]);

    const fetchPlaintiffs = async (uid: string, urole: UserRole) => {
        setLoading(true);
        let query = supabase.from('plaintiffs')
            .select('id, display_id, created_at, first_name, last_name, email, phone, status, case_type, listing_price, sold_price, sold_date, completed_appointment, buy_status, sent_to_lawyer_date, assigned_lawyer_id, assigned_recruiter_id, questionnaire_data')
            .order('created_at', { ascending: false });

        if (urole === 'lawyer') {
            query = query.eq('assigned_lawyer_id', uid);
        } else if (urole === 'recruiter') {
            query = query.eq('assigned_recruiter_id', uid);
        }

        const { data } = await query;
        if (data) setPlaintiffs(data as Plaintiff[]);
        setLoading(false);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">My Plaintiffs</h1>
                    <p className="text-slate-500">View cases assigned to you.</p>
                </div>
            </div>

            <PlaintiffTable plaintiffs={plaintiffs} role={role} loading={loading} />
        </div>
    );
}
