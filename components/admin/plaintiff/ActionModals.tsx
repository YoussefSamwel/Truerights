'use client';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { UserProfile, UserRole } from '@/types';
import { X, Calendar, User, Search, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { format, isSameDay } from 'date-fns';

interface ActionModalsProps {
    isOpen: boolean;
    onClose: () => void;
    type: 'schedule_lawyer' | 'post_lawyer' | 'post_recruiter' | null;
    plaintiffId: string;
    currentUserRole: UserRole;
}

interface AvailabilitySlot {
    id: string;
    lawyer_id: string;
    start_time: string;
    end_time: string;
}

export default function ActionModals({ isOpen, onClose, type, plaintiffId, currentUserRole }: ActionModalsProps) {
    const [step, setStep] = useState<'select_user' | 'schedule_form'>('select_user');
    const [users, setUsers] = useState<UserProfile[]>([]);
    const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);

    // Schedule Form
    const [date, setDate] = useState('');
    const [selectedSlot, setSelectedSlot] = useState<AvailabilitySlot | null>(null);
    const [notes, setNotes] = useState('');

    // Availability for selected lawyer on selected date
    const [availableSlots, setAvailableSlots] = useState<AvailabilitySlot[]>([]);
    const [loadingSlots, setLoadingSlots] = useState(false);

    const supabase = createClient();

    useEffect(() => {
        if (isOpen && type) {
            setStep('select_user');
            setSelectedUser(null);
            setDate('');
            setSelectedSlot(null);
            setNotes('');
            setAvailableSlots([]);
            fetchUsers(type);
        }
    }, [isOpen, type]);

    // Fetch available slots when date changes
    useEffect(() => {
        if (selectedUser && date && type === 'schedule_lawyer') {
            fetchAvailableSlots(selectedUser.id, date);
        }
    }, [date, selectedUser]);

    const fetchUsers = async (actionType: string) => {
        setLoading(true);
        let targetRole: UserRole | UserRole[] = 'lawyer';

        if (actionType === 'schedule_lawyer' || actionType === 'post_lawyer') targetRole = 'lawyer';
        if (actionType === 'post_recruiter') targetRole = 'recruiter';

        let query = supabase.from('profiles').select('*');

        if (Array.isArray(targetRole)) {
            query = query.in('role', targetRole);
        } else {
            query = query.eq('role', targetRole);
        }

        const { data } = await query;
        if (data) setUsers(data as UserProfile[]);
        setLoading(false);
    };

    const fetchAvailableSlots = async (lawyerId: string, selectedDate: string) => {
        setLoadingSlots(true);
        setSelectedSlot(null);

        // Get the start and end of the selected date
        const dayStart = new Date(`${selectedDate}T00:00:00`);
        const dayEnd = new Date(`${selectedDate}T23:59:59`);

        const { data, error } = await supabase
            .from('lawyer_availability')
            .select('id, lawyer_id, start_time, end_time')
            .eq('lawyer_id', lawyerId)
            .gte('start_time', dayStart.toISOString())
            .lt('start_time', dayEnd.toISOString())
            .order('start_time', { ascending: true });

        if (error) {
            console.error('Error fetching slots:', error);
        }

        setAvailableSlots((data || []) as AvailabilitySlot[]);
        setLoadingSlots(false);
    };

    const handleUserSelect = (user: UserProfile) => {
        setSelectedUser(user);
        if (type?.startsWith('schedule')) {
            setStep('schedule_form');
        } else {
            handleAssignUser(user);
        }
    };

    const handleAssignUser = async (user: UserProfile) => {
        setLoading(true);
        const updates: any = {};

        if (type === 'post_lawyer') updates.assigned_lawyer_id = user.id;
        if (type === 'post_recruiter') updates.assigned_recruiter_id = user.id;

        const { error } = await supabase
            .from('plaintiffs')
            .update(updates)
            .eq('id', plaintiffId);

        setLoading(false);
        if (error) {
            alert("Error assigning: " + error.message);
        } else {
            alert(`Successfully posted to ${user.first_name || 'User'}!`);
            onClose();
            window.location.reload();
        }
    };

    const handleScheduleSubmit = async () => {
        if (!selectedSlot || !selectedUser) return;
        setLoading(true);

        // Use the slot's start_time as the appointment time
        const { error } = await supabase
            .from('appointments')
            .insert({
                plaintiff_id: plaintiffId,
                date: selectedSlot.start_time,
                notes: notes,
                status: 'Scheduled',
                lawyer_id: type === 'schedule_lawyer' ? selectedUser.id : null,
            });

        setLoading(false);
        if (error) {
            alert("Error scheduling: " + error.message);
        } else {
            alert("Appointment Scheduled!");
            onClose();
            window.location.reload();
        }
    };

    if (!isOpen) return null;

    const filteredUsers = users.filter(u =>
        (u.first_name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (u.email?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    );

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center p-4 border-b">
                    <h3 className="font-bold text-lg text-slate-800">
                        {step === 'select_user' ? 'Select User' : 'Schedule Appointment'}
                    </h3>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full">
                        <X size={20} className="text-slate-500" />
                    </button>
                </div>

                <div className="p-4">
                    {step === 'select_user' && (
                        <>
                            <div className="relative mb-4">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search users..."
                                    className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={searchTerm}
                                    onChange={e => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <div className="max-h-[300px] overflow-y-auto space-y-2">
                                {loading && <div className="text-center p-4 text-slate-500">Loading...</div>}
                                {!loading && filteredUsers.length === 0 && <div className="text-center p-4 text-slate-500">No users found.</div>}
                                {filteredUsers.map(user => (
                                    <button
                                        key={user.id}
                                        onClick={() => handleUserSelect(user)}
                                        className="w-full flex items-center gap-3 p-3 hover:bg-slate-50 border rounded-lg transition-colors text-left group"
                                    >
                                        <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">
                                            {user.first_name?.[0] || user.email[0].toUpperCase()}
                                        </div>
                                        <div>
                                            <div className="font-bold text-slate-800">{user.first_name} {user.last_name}</div>
                                            <div className="text-xs text-slate-500">{user.email}</div>
                                            <div className="text-xs text-blue-600 font-medium capitalize">{user.role}</div>
                                        </div>
                                        <CheckCircle className="ml-auto text-transparent group-hover:text-blue-200" size={20} />
                                    </button>
                                ))}
                            </div>
                        </>
                    )}

                    {step === 'schedule_form' && selectedUser && (
                        <div className="space-y-4">
                            <div className="flex items-center gap-3 p-3 bg-blue-50 border border-blue-100 rounded-lg">
                                <User className="text-blue-600" size={20} />
                                <div>
                                    <div className="font-bold text-slate-800">Scheduling for: {selectedUser.first_name} {selectedUser.last_name}</div>
                                    <div className="text-xs text-slate-500">{selectedUser.email}</div>
                                </div>
                            </div>

                            {/* Date Picker */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Select Date</label>
                                <input
                                    type="date"
                                    className="w-full px-3 py-2 border rounded-lg bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={date}
                                    onChange={e => setDate(e.target.value)}
                                />
                            </div>

                            {/* Available Slots */}
                            {date && (
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">
                                        Available Time Slots
                                    </label>
                                    {loadingSlots ? (
                                        <div className="text-center p-4 text-slate-500 text-sm">Loading slots...</div>
                                    ) : availableSlots.length === 0 ? (
                                        <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 text-sm">
                                            <AlertTriangle size={16} />
                                            <span className="font-medium">No free slots on this date. Pick another date.</span>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-2 gap-2 max-h-[200px] overflow-y-auto">
                                            {availableSlots.map(slot => {
                                                const isSelected = selectedSlot?.id === slot.id;
                                                return (
                                                    <button
                                                        key={slot.id}
                                                        onClick={() => setSelectedSlot(slot)}
                                                        className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-semibold transition-all
                                                            ${isSelected
                                                                ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-200'
                                                                : 'bg-white text-slate-700 border-slate-200 hover:bg-blue-50 hover:border-blue-300'
                                                            }`}
                                                    >
                                                        <Clock size={14} className={isSelected ? 'text-blue-200' : 'text-slate-400'} />
                                                        {format(new Date(slot.start_time), 'h:mm a')} - {format(new Date(slot.end_time), 'h:mm a')}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Notes */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Notes</label>
                                <textarea
                                    className="w-full px-3 py-2 border rounded-lg bg-white h-20 focus:ring-2 focus:ring-blue-500 outline-none"
                                    placeholder="Appointment details..."
                                    value={notes}
                                    onChange={e => setNotes(e.target.value)}
                                />
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={() => { setStep('select_user'); setDate(''); setSelectedSlot(null); }}
                                    className="flex-1 px-4 py-2 border text-slate-600 rounded-lg font-bold hover:bg-slate-50"
                                >
                                    Back
                                </button>
                                <button
                                    onClick={handleScheduleSubmit}
                                    disabled={loading || !selectedSlot}
                                    className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-blue-700 shadow-lg shadow-blue-500/20 disabled:opacity-50 transition-colors"
                                >
                                    {loading ? 'Scheduling...' : 'Confirm'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
