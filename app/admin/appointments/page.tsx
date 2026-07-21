'use client';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { UserRole } from '@/types';
import { Loader2, Calendar as CalendarIcon } from 'lucide-react';

// Lazy-load FullCalendar to reduce initial bundle size (~200KB)
const FullCalendar = dynamic(() => import('@fullcalendar/react'), { ssr: false });
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';

export default function AppointmentsCalendar() {
    const supabase = createClient();
    const router = useRouter();
    const [events, setEvents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [role, setRole] = useState<UserRole | null>(null);

    useEffect(() => {
        const fetchUserAndAppts = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.replace('/login');
                return;
            }

            const { data: profile } = await supabase
                .from('profiles')
                .select('role')
                .eq('id', user.id)
                .single();

            if (profile) setRole(profile.role as UserRole);

            // Fetch all appointments with plaintiff info
            const { data: appts, error } = await supabase
                .from('appointments')
                .select(`
                    id,
                    date,
                    status,
                    plaintiffs (
                        id,
                        first_name,
                        last_name,
                        phone
                    )
                `);

            if (appts) {
                const formatted = appts.map((a: any) => ({
                    id: a.plaintiffs?.id,
                    title: `${a.plaintiffs?.first_name || ''} ${a.plaintiffs?.last_name || ''} ${a.plaintiffs?.phone || ''}`,
                    start: a.date,
                    backgroundColor: '#3b82f6', // blue-500
                    borderColor: '#2563eb', // blue-600
                    textColor: '#ffffff',
                    extendedProps: {
                        plaintiffId: a.plaintiffs?.id
                    }
                }));
                setEvents(formatted);
            }
            setLoading(false);
        };

        fetchUserAndAppts();
    }, []);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-500">
                <Loader2 className="animate-spin mb-2" size={32} />
                <p className="font-medium">Loading Calendar...</p>
            </div>
        );
    }

    if (!['admin', 'superadmin'].includes(role || '')) {
        return (
            <div className="p-12 text-center text-slate-500">
                <p>Access Denied. Only Admins can view the full calendar.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-500">

            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden">
                <style jsx global>{`
                    .fc .fc-toolbar-title {
                        font-size: 1.5rem;
                        font-weight: 800;
                        color: #0f172a; /* slate-900 */
                        text-transform: capitalize;
                    }
                    .fc .fc-button-primary {
                        background-color: white;
                        border-color: #e2e8f0;
                        color: #64748b;
                        font-weight: 700;
                        text-transform: capitalize;
                        border-radius: 0.75rem;
                        padding: 0.5rem 1rem;
                        box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05);
                        transition: all 0.2s;
                    }
                    .fc .fc-button-primary:hover {
                        background-color: #f8fafc;
                        border-color: #cbd5e1;
                        color: #334155;
                        transform: translateY(-1px);
                    }
                    .fc .fc-button-primary:not(:disabled).fc-button-active, 
                    .fc .fc-button-primary:not(:disabled):active {
                        background-color: #2563eb;
                        border-color: #2563eb;
                        color: white;
                        box-shadow: 0 4px 6px -1px rgb(37 99 235 / 0.2);
                    }
                    .fc-theme-standard td, .fc-theme-standard th {
                        border-color: #f1f5f9;
                    }
                    .fc-col-header-cell-cushion {
                        color: #64748b;
                        font-weight: 700;
                        text-transform: uppercase;
                        font-size: 0.75rem;
                        letter-spacing: 0.05em;
                        padding: 1rem 0;
                    }
                    .fc-daygrid-day-number {
                        font-weight: 600;
                        color: #475569;
                        padding: 0.5rem;
                    }
                    .fc-event {
                        cursor: pointer;
                        border-radius: 6px;
                        font-size: 0.85rem;
                        font-weight: 600;
                        padding: 2px 4px;
                        border: none;
                        box-shadow: 0 2px 4px -1px rgb(0 0 0 / 0.1);
                        transition: transform 0.1s;
                    }
                    .fc-event:hover {
                        transform: scale(1.02);
                        z-index: 5;
                    }
                    .fc-day-today {
                        background-color: #f8fafc !important;
                    }
                `}</style>
                <FullCalendar
                    plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                    initialView="dayGridMonth"
                    headerToolbar={{
                        left: 'prev,next today',
                        center: 'title',
                        right: 'dayGridMonth,timeGridWeek,timeGridDay'
                    }}
                    events={events}
                    eventClick={(info) => {
                        const pid = info.event.extendedProps.plaintiffId;
                        if (pid) router.push(`/admin/plaintiffs/${pid}`);
                    }}
                    height="750px"
                    slotDuration="00:30:00"
                    slotLabelInterval="00:30:00"
                />
            </div>
        </div>
    );
}
