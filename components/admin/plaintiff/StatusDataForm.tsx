'use client';
import { Plaintiff, PlaintiffStatus, UserRole, PlaintiffNote } from '@/types';
import { useState, useEffect, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Clock, Send, Calendar, Trash2 } from 'lucide-react';

interface Props {
    plaintiff: Plaintiff;
    role: UserRole;
}

interface PlaintiffNoteWithAuthor extends PlaintiffNote {
    author_name?: string;
}

const STATUS_OPTIONS: PlaintiffStatus[] = [
    'Lead', 'Left Message 1', 'Left Message 2', 'Left Message 3',
    'Left Message 4', 'Left Final Message', 'Not Interested',
    'Call Completed', 'No Claim', 'Ready for Sale',
    'Sent to Prospective Buyer', 'Sold', 'Statute of Limitations',
    'Dead', 'Workers Comp Sold', 'Workers Comp Ready for Sale',
    'Lead Buyer Ready for Sale', 'Lead Buyer Sale Failed'
];

export default function StatusDataForm({ plaintiff, role }: Props) {
    const [data, setData] = useState(plaintiff);
    const [statusSaving, setStatusSaving] = useState(false);
    const [message, setMessage] = useState('');

    // Notes chat
    const [notes, setNotes] = useState<PlaintiffNoteWithAuthor[]>([]);
    const [newNote, setNewNote] = useState('');
    const [submittingNote, setSubmittingNote] = useState(false);
    const [currentUserId, setCurrentUserId] = useState<string | null>(null);
    const notesEndRef = useRef<HTMLDivElement>(null);

    // Appointment Scheduling
    const [appointments, setAppointments] = useState<any[]>([]);
    const [newApptDate, setNewApptDate] = useState('');
    const [apptSaving, setApptSaving] = useState(false);

    const canEdit = ['admin', 'superadmin'].includes(role);
    const supabase = createClient();

    useEffect(() => {
        const init = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) setCurrentUserId(user.id);
            fetchNotes();
            fetchAppointments();
        };
        init();
    }, []);

    const fetchNotes = async () => {
        const { data: notesData } = await supabase
            .from('plaintiff_notes')
            .select('*, profiles:author_id(first_name, last_name)')
            .eq('plaintiff_id', plaintiff.id)
            .order('created_at', { ascending: true });

        if (notesData) {
            const mapped: PlaintiffNoteWithAuthor[] = notesData.map((n: any) => ({
                id: n.id,
                created_at: n.created_at,
                plaintiff_id: n.plaintiff_id,
                author_id: n.author_id,
                content: n.content,
                author_name: n.profiles
                    ? `${n.profiles.first_name || ''} ${n.profiles.last_name || ''}`.trim() || 'Unknown'
                    : 'Unknown'
            }));
            setNotes(mapped);
        }
    };

    const fetchAppointments = async () => {
        const { data: appts } = await supabase
            .from('appointments')
            .select('*')
            .eq('plaintiff_id', plaintiff.id)
            .order('date', { ascending: true });

        if (appts) setAppointments(appts);
    };

    const handleScheduleAppt = async () => {
        if (!canEdit || !newApptDate) return;
        setApptSaving(true);

        const { error } = await supabase
            .from('appointments')
            .insert({
                plaintiff_id: plaintiff.id,
                date: new Date(newApptDate).toISOString(),
                status: 'Scheduled'
            });

        if (error) {
            alert('Error scheduling: ' + error.message);
        } else {
            setNewApptDate('');
            await fetchAppointments();
            setMessage('Appointment scheduled.');
            setTimeout(() => setMessage(''), 2000);
        }
        setApptSaving(false);
    };

    const handleDeleteAppt = async (id: string) => {
        if (!canEdit || !confirm('Remove this appointment from the schedule?')) return;

        const { error } = await supabase
            .from('appointments')
            .delete()
            .eq('id', id);

        if (error) {
            alert('Error deleting: ' + error.message);
        } else {
            await fetchAppointments();
        }
    };

    const handleStatusChange = async (newStatus: string) => {
        if (!canEdit) return;
        setStatusSaving(true);
        setData(prev => ({ ...prev, status: newStatus as PlaintiffStatus }));

        const { error } = await supabase
            .from('plaintiffs')
            .update({ status: newStatus, status_updated_at: new Date().toISOString() })
            .eq('id', plaintiff.id);

        if (error) {
            setMessage('Error updating status: ' + error.message);
        } else {
            setMessage('Status updated.');
            setTimeout(() => setMessage(''), 2000);
        }
        setStatusSaving(false);
    };

    const handleSubmitNote = async () => {
        if (!newNote.trim() || !currentUserId) return;
        setSubmittingNote(true);

        const { error } = await supabase
            .from('plaintiff_notes')
            .insert({
                plaintiff_id: plaintiff.id,
                author_id: currentUserId,
                content: newNote.trim()
            });

        if (error) {
            alert('Error submitting note: ' + error.message);
        } else {
            setNewNote('');
            await fetchNotes();
            setTimeout(() => notesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
        }
        setSubmittingNote(false);
    };

    return (
        <div className="space-y-8 max-w-4xl">
            {/* STATUS SECTION */}
            <div>
                <h3 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2">Status Tracking</h3>
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Current Status</label>
                    <select
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                        value={data.status || ''}
                        onChange={e => handleStatusChange(e.target.value)}
                        disabled={!canEdit || statusSaving}
                    >
                        <option value="">Select...</option>
                        {STATUS_OPTIONS.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                        ))}
                    </select>
                </div>
                {message && <p className="text-green-600 text-sm font-bold mt-2">{message}</p>}

                {/* Completed Appointment */}
                <div className="mt-4 pt-4 border-t border-slate-100 bg-slate-50/50 p-3 rounded-lg">
                    <label className="block text-sm font-bold text-slate-700 mb-2">Completed Intake?</label>
                    <div className="flex gap-4">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="radio"
                                name="completed_appt"
                                checked={data.completed_appointment === true}
                                onChange={async () => {
                                    if (canEdit) {
                                        setData(p => ({ ...p, completed_appointment: true }));
                                        const { error } = await supabase.from('plaintiffs').update({ completed_appointment: true }).eq('id', plaintiff.id);
                                        if (error) alert("Error saving: " + error.message);
                                    }
                                }}
                                disabled={!canEdit}
                                className="accent-blue-600 w-4 h-4"
                            />
                            <span className="text-sm text-slate-700 font-medium">Yes</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="radio"
                                name="completed_appt"
                                checked={data.completed_appointment === false || data.completed_appointment === null}
                                onChange={async () => {
                                    if (canEdit) {
                                        setData(p => ({ ...p, completed_appointment: false }));
                                        const { error } = await supabase.from('plaintiffs').update({ completed_appointment: false }).eq('id', plaintiff.id);
                                        if (error) alert("Error saving: " + error.message);
                                    }
                                }}
                                disabled={!canEdit}
                                className="accent-blue-600 w-4 h-4"
                            />
                            <span className="text-sm text-slate-700 font-medium">No</span>
                        </label>
                    </div>
                </div>
            </div>

            {/* APPOINTMENT MANAGEMENT */}
            <div>
                <h3 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2 flex items-center gap-2">
                    <Clock size={18} /> Appointment Management
                </h3>

                {/* Schedule New */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mb-6">
                    <h4 className="text-sm font-bold text-slate-700 mb-3">Schedule New Appointment</h4>
                    <div className="flex gap-4 items-end">
                        <div className="flex-1">
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Date & Time</label>
                            <input
                                type="datetime-local"
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={newApptDate}
                                onChange={e => setNewApptDate(e.target.value)}
                                disabled={!canEdit}
                            />
                        </div>
                        <button
                            onClick={handleScheduleAppt}
                            disabled={apptSaving || !canEdit || !newApptDate}
                            className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 disabled:opacity-50 h-[42px]"
                        >
                            {apptSaving ? 'Scheduling...' : 'Schedule'}
                        </button>
                    </div>
                </div>

                {/* Upcoming List */}
                <div className="space-y-3">
                    <h4 className="text-sm font-bold text-slate-700">Scheduled Appointments</h4>
                    {appointments.length === 0 ? (
                        <p className="text-sm text-slate-400 italic">No upcoming appointments.</p>
                    ) : (
                        appointments.map(appt => (
                            <div key={appt.id} className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg shadow-sm">
                                <div className="flex items-center gap-3">
                                    <div className="bg-blue-100 text-blue-600 p-2 rounded-lg">
                                        <Calendar size={18} />
                                    </div>
                                    <div>
                                        <div className="font-bold text-slate-800">
                                            {new Date(appt.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                                        </div>
                                        <div className="text-xs text-slate-500 font-medium bg-slate-100 px-2 py-0.5 rounded inline-block mt-0.5">
                                            {appt.status}
                                        </div>
                                    </div>
                                </div>
                                {canEdit && (
                                    <button
                                        onClick={() => handleDeleteAppt(appt.id)}
                                        className="text-red-500 hover:text-red-700 p-2 hover:bg-red-50 rounded-lg transition-colors text-xs font-bold"
                                    >
                                        Remove
                                    </button>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* NOTES — Chat Style */}
            <div>
                <h3 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2">Notes</h3>

                {/* Notes List */}
                <div className="border border-slate-200 rounded-lg divide-y divide-slate-100 mb-4 max-h-[400px] overflow-y-auto">
                    {notes.length === 0 ? (
                        <div className="p-6 text-center text-slate-400 text-sm">No notes yet.</div>
                    ) : (
                        notes.map(note => (
                            <div key={note.id} className="p-4">
                                <div className="font-bold text-slate-800 text-sm">{note.author_name}</div>
                                <div className="text-slate-600 text-sm mt-1">{note.content}</div>
                                <div className="text-slate-400 text-xs mt-2">
                                    {new Date(note.created_at).toLocaleString('en-US', {
                                        month: '2-digit',
                                        day: '2-digit',
                                        year: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit',
                                        second: '2-digit',
                                        hour12: true
                                    })}
                                </div>
                            </div>
                        ))
                    )}
                    <div ref={notesEndRef} />
                </div>

                {/* New Note Input */}
                {canEdit && (
                    <div>
                        <textarea
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px] resize-none"
                            placeholder="Add a new note..."
                            value={newNote}
                            onChange={e => setNewNote(e.target.value)}
                        />
                        <div className="flex justify-start mt-2">
                            <button
                                onClick={handleSubmitNote}
                                disabled={submittingNote || !newNote.trim()}
                                className="inline-flex items-center gap-2 bg-slate-900 text-white px-5 py-2 rounded-lg font-bold hover:bg-slate-800 disabled:opacity-50 text-sm"
                            >
                                <Send size={14} /> {submittingNote ? 'Submitting...' : 'Submit Note'}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
