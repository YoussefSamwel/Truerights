'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Appointment, UserProfile } from '@/types';
import CalendarView from '@/components/admin/appointments/CalendarView';
import { Filter, User } from 'lucide-react';

export default function LawyerAppointmentsPage() {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [lawyers, setLawyers] = useState<UserProfile[]>([]);
    const [selectedLawyerId, setSelectedLawyerId] = useState<string>('');
    const [loading, setLoading] = useState(false);

    const supabase = createClient();

    useEffect(() => {
        const fetchLawyers = async () => {
            const { data } = await supabase
                .from('profiles')
                .select('id, first_name, last_name, email')
                .eq('role', 'lawyer');
            if (data) setLawyers(data as UserProfile[]);
        };
        fetchLawyers();
    }, []);

    useEffect(() => {
        if (!selectedLawyerId) return;

        const fetchAppts = async () => {
            setLoading(true);
            const { data } = await supabase
                .from('appointments')
                .select('*')
                .eq('lawyer_id', selectedLawyerId);

            if (data) setAppointments(data as Appointment[]);
            setLoading(false);
        };
        fetchAppts();
    }, [selectedLawyerId]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Lawyer Master Schedule</h1>
                    <p className="text-slate-500">Select a lawyer to view their appointments and consultations.</p>
                </div>

                <div className="flex items-center gap-4">
                    {/* Lawyer Filter */}
                    <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200 shadow-sm min-w-[250px]">
                        <Filter size={16} className="text-slate-400" />
                        <select
                            className="bg-transparent text-sm font-semibold text-slate-700 focus:outline-none w-full"
                            value={selectedLawyerId}
                            onChange={(e) => setSelectedLawyerId(e.target.value)}
                        >
                            <option value="" disabled>Select Lawyer...</option>
                            {lawyers.map(l => (
                                <option key={l.id} value={l.id}>
                                    {l.first_name} {l.last_name} ({l.email})
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {selectedLawyerId ? (
                <div className="animate-in fade-in zoom-in-95 duration-300">
                    <CalendarView
                        appointments={appointments}
                        lawyerId={selectedLawyerId} // Added
                        role="admin"
                        onDateClick={() => { }}
                    />
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center p-20 bg-white rounded-2xl border border-slate-200 border-dashed text-slate-400">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                        <User size={32} className="text-slate-300" />
                    </div>
                    <p className="font-semibold text-lg">No Lawyer Selected</p>
                    <p className="text-sm">Please select a lawyer from the dropdown above to view their schedule.</p>
                </div>
            )}
        </div>
    );
}
