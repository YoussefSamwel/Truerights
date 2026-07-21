'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Appointment } from '@/types';
import { useAuth } from '@/context/AuthProvider';
import CalendarView from '@/components/admin/appointments/CalendarView';

export default function LawyerOwnSchedulePage() {
    const { userId } = useAuth();
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const supabase = createClient();

    useEffect(() => {
        if (!userId) return;

        const fetchApts = async () => {
            const { data } = await supabase
                .from('appointments')
                .select('id, created_at, date, plaintiff_id, lawyer_id, status, confirmation_status, notes')
                .eq('lawyer_id', userId);

            if (data) setAppointments(data as Appointment[]);
        };
        fetchApts();
    }, [userId]);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">My Legal Calendar</h1>
                <p className="text-slate-500">Scheduled consultations and case reviews.</p>
            </div>

            <CalendarView
                appointments={appointments}
                role="lawyer"
                onDateClick={() => { }}
            />
        </div>
    );
}
