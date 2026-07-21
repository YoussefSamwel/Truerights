'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Appointment, UserRole } from '@/types';
import { ChevronLeft, ChevronRight, Save, Loader2 } from 'lucide-react';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, addDays, startOfDay } from 'date-fns';

interface Props {
    appointments: Appointment[];
    lawyerId?: string;
    role: UserRole;
    onDateClick?: (date: Date) => void;
    onAppointmentClick?: (appt: Appointment) => void;
}

type ViewMode = 'month' | 'week' | 'day';

interface AvailabilitySlot {
    id?: string;
    lawyer_id: string;
    start_time: string;
    end_time: string;
}

interface EnrichedAppointment extends Appointment {
    plaintiff_display_id?: string;
}

export default function CalendarView({ appointments, lawyerId, role, onDateClick, onAppointmentClick }: Props) {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [viewMode, setViewMode] = useState<ViewMode>('month');
    const [availabilities, setAvailabilities] = useState<AvailabilitySlot[]>([]);
    const [loadingAvail, setLoadingAvail] = useState(false);
    const [enrichedAppointments, setEnrichedAppointments] = useState<EnrichedAppointment[]>([]);

    const [pendingChanges, setPendingChanges] = useState<{
        added: AvailabilitySlot[],
        removedIds: string[]
    }>({ added: [], removedIds: [] });
    const [saving, setSaving] = useState(false);
    const [saveMessage, setSaveMessage] = useState<string | null>(null);

    const supabase = createClient();

    // Resolve effective lawyer ID
    const [effectiveLawyerId, setEffectiveLawyerId] = useState<string | null>(lawyerId || null);

    useEffect(() => {
        if (lawyerId) {
            setEffectiveLawyerId(lawyerId);
            return;
        }
        if (role === 'lawyer' && !lawyerId) {
            const resolveId = async () => {
                const { data: { user } } = await supabase.auth.getUser();
                if (user) setEffectiveLawyerId(user.id);
            };
            resolveId();
        }
    }, [lawyerId, role]);

    useEffect(() => {
        if (effectiveLawyerId) {
            fetchAvailability();
        }
    }, [effectiveLawyerId, currentDate, viewMode]);

    // Enrich appointments with plaintiff display_id
    useEffect(() => {
        const enrich = async () => {
            if (appointments.length === 0) {
                setEnrichedAppointments([]);
                return;
            }

            const plaintiffIds = [...new Set(appointments.filter(a => a.plaintiff_id).map(a => a.plaintiff_id!))];
            if (plaintiffIds.length === 0) {
                setEnrichedAppointments(appointments.map(a => ({ ...a })));
                return;
            }

            const { data: plaintiffs } = await supabase
                .from('plaintiffs')
                .select('id, display_id')
                .in('id', plaintiffIds);

            const idMap = new Map<string, string>();
            if (plaintiffs) {
                plaintiffs.forEach((p: any) => idMap.set(p.id, p.display_id));
            }

            setEnrichedAppointments(appointments.map(a => ({
                ...a,
                plaintiff_display_id: a.plaintiff_id ? idMap.get(a.plaintiff_id) || undefined : undefined,
            })));
        };
        enrich();
    }, [appointments]);

    const fetchAvailability = async () => {
        if (!effectiveLawyerId) return;
        setLoadingAvail(true);

        let rangeStart: Date, rangeEnd: Date;
        if (viewMode === 'month') {
            rangeStart = startOfWeek(startOfMonth(currentDate));
            rangeEnd = endOfWeek(endOfMonth(currentDate));
        } else if (viewMode === 'week') {
            rangeStart = startOfWeek(currentDate);
            rangeEnd = endOfWeek(currentDate);
        } else {
            rangeStart = startOfDay(currentDate);
            rangeEnd = addDays(rangeStart, 1);
        }

        const { data, error } = await supabase
            .from('lawyer_availability')
            .select('id, lawyer_id, start_time, end_time')
            .eq('lawyer_id', effectiveLawyerId)
            .gte('start_time', rangeStart.toISOString())
            .lt('start_time', rangeEnd.toISOString());

        if (error) {
            console.error('Error fetching availability:', error);
        }

        if (data) setAvailabilities(data as AvailabilitySlot[]);
        setPendingChanges({ added: [], removedIds: [] });
        setLoadingAvail(false);
    };

    const handleSaveSchedule = async () => {
        if (!effectiveLawyerId) return;
        setSaving(true);
        setSaveMessage(null);

        try {
            if (pendingChanges.removedIds.length > 0) {
                const { error } = await supabase.from('lawyer_availability').delete().in('id', pendingChanges.removedIds);
                if (error) {
                    console.error('Error deleting slots:', error);
                    setSaveMessage('Error removing slots: ' + error.message);
                    setSaving(false);
                    return;
                }
            }

            if (pendingChanges.added.length > 0) {
                const toInsert = pendingChanges.added.map(a => ({
                    lawyer_id: effectiveLawyerId,
                    start_time: a.start_time,
                    end_time: a.end_time,
                }));
                const { error } = await supabase.from('lawyer_availability').insert(toInsert);
                if (error) {
                    console.error('Error inserting slots:', error);
                    setSaveMessage('Error saving slots: ' + error.message);
                    setSaving(false);
                    return;
                }
            }

            await fetchAvailability();
            setSaveMessage('Schedule saved!');
            setTimeout(() => setSaveMessage(null), 3000);
        } catch (error) {
            console.error('Unexpected error:', error);
            setSaveMessage('Unexpected error saving schedule.');
        } finally {
            setSaving(false);
        }
    };

    const toggleAvailability = (slotStart: Date, slotEnd: Date) => {
        if (role !== 'lawyer') return;

        const startStr = slotStart.toISOString();
        const endStr = slotEnd.toISOString();

        const pendingAddIndex = pendingChanges.added.findIndex(a => a.start_time === startStr);
        if (pendingAddIndex >= 0) {
            const newAdded = [...pendingChanges.added];
            newAdded.splice(pendingAddIndex, 1);
            setPendingChanges(prev => ({ ...prev, added: newAdded }));
            return;
        }

        const existing = availabilities.find(a => {
            return !pendingChanges.removedIds.includes(a.id!) &&
                new Date(a.start_time).getTime() === slotStart.getTime();
        });

        if (existing) {
            setPendingChanges(prev => ({
                ...prev,
                removedIds: [...prev.removedIds, existing.id!]
            }));
        } else {
            setPendingChanges(prev => ({
                ...prev,
                added: [...prev.added, {
                    lawyer_id: effectiveLawyerId!,
                    start_time: startStr,
                    end_time: endStr,
                }]
            }));
        }
    };

    const next = () => {
        if (viewMode === 'month') setCurrentDate(addMonths(currentDate, 1));
        else if (viewMode === 'week') setCurrentDate(addDays(currentDate, 7));
        else setCurrentDate(addDays(currentDate, 1));
    };

    const prev = () => {
        if (viewMode === 'month') setCurrentDate(subMonths(currentDate, 1));
        else if (viewMode === 'week') setCurrentDate(addDays(currentDate, -7));
        else setCurrentDate(addDays(currentDate, -1));
    };

    const hasPending = pendingChanges.added.length > 0 || pendingChanges.removedIds.length > 0;

    // Helper: check if a slot is free (considering pending changes)
    const isSlotFree = (slotStart: Date) => {
        const inDb = availabilities.some(a => {
            if (pendingChanges.removedIds.includes(a.id!)) return false;
            return new Date(a.start_time).getTime() === slotStart.getTime();
        });
        const inPending = pendingChanges.added.some(a => {
            return new Date(a.start_time).getTime() === slotStart.getTime();
        });
        return inDb || inPending;
    };

    const renderHeader = () => (
        <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
                <button onClick={prev} className="p-1 hover:bg-slate-100 rounded"><ChevronLeft /></button>
                <h2 className="text-lg font-bold text-slate-800">
                    {format(currentDate, viewMode === 'month' ? 'MMMM yyyy' : 'MMM d, yyyy')}
                </h2>
                <button onClick={next} className="p-1 hover:bg-slate-100 rounded"><ChevronRight /></button>
            </div>
            <div className="flex items-center gap-2">
                <div className="flex bg-slate-100 rounded-lg p-1">
                    <button onClick={() => setViewMode('month')} className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${viewMode === 'month' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500'}`}>Month</button>
                    <button onClick={() => setViewMode('week')} className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${viewMode === 'week' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500'}`}>Week</button>
                    <button onClick={() => setViewMode('day')} className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${viewMode === 'day' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500'}`}>Day</button>
                </div>

                {saveMessage && (
                    <span className={`text-sm font-bold px-3 py-1 rounded-lg ${saveMessage.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                        {saveMessage}
                    </span>
                )}

                {role === 'lawyer' && hasPending && (
                    <button
                        onClick={handleSaveSchedule}
                        disabled={saving}
                        className="flex items-center gap-2 bg-green-600 text-white px-4 py-1.5 rounded-lg font-bold text-sm hover:bg-green-700 transition-colors shadow-lg shadow-green-200"
                    >
                        {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                        {saving ? 'Saving...' : 'Save Schedule'}
                    </button>
                )}
            </div>
        </div>
    );

    const renderMonth = () => {
        const monthStart = startOfMonth(currentDate);
        const monthEnd = endOfMonth(monthStart);
        const calStart = startOfWeek(monthStart);
        const calEnd = endOfWeek(monthEnd);
        const rows: React.ReactElement[] = [];
        let days: React.ReactElement[] = [];
        let day = calStart;

        while (day <= calEnd) {
            for (let i = 0; i < 7; i++) {
                const cloneDay = new Date(day);
                const isCurrentMonth = isSameMonth(cloneDay, monthStart);

                // Get free slots for this day
                const dayAvailSlots = availabilities.filter(a =>
                    isSameDay(new Date(a.start_time), cloneDay)
                );

                // Get appointments for this day
                const dayAppointments = enrichedAppointments.filter(a =>
                    isSameDay(new Date(a.date), cloneDay)
                );

                const hasAvailability = dayAvailSlots.length > 0;
                const hasAppointments = dayAppointments.length > 0;

                let bgClass = "";
                let textColor = "";

                if (isCurrentMonth) {
                    if (hasAppointments) {
                        bgClass = "bg-blue-50 hover:bg-blue-100";
                        textColor = "text-blue-800";
                    } else if (hasAvailability) {
                        bgClass = "bg-green-50 hover:bg-green-100";
                        textColor = "text-green-700";
                    } else {
                        bgClass = "bg-white hover:bg-slate-50";
                        textColor = "text-slate-700";
                    }
                } else {
                    bgClass = "bg-slate-50/50";
                    textColor = "text-slate-300";
                }

                days.push(
                    <div
                        key={cloneDay.toISOString()}
                        className={`min-h-[110px] p-1.5 border-r border-b border-slate-100 relative group cursor-pointer transition-colors ${bgClass} ${textColor}`}
                        onClick={() => { setCurrentDate(cloneDay); setViewMode('day'); }}
                    >
                        <span className="text-sm font-bold">{format(cloneDay, 'd')}</span>
                        {isCurrentMonth && (
                            <div className="mt-1 space-y-0.5 overflow-hidden max-h-[80px]">
                                {/* Show appointments first */}
                                {dayAppointments.slice(0, 2).map(appt => (
                                    <div
                                        key={appt.id}
                                        className="flex items-center gap-1 px-1.5 py-0.5 bg-blue-600 text-white text-[9px] font-bold rounded truncate"
                                        onClick={(e) => { e.stopPropagation(); if (onAppointmentClick) onAppointmentClick(appt); }}
                                    >
                                        <span>{format(new Date(appt.date), 'h:mm a')}</span>
                                        {appt.plaintiff_display_id && (
                                            <span className="opacity-80">• {appt.plaintiff_display_id}</span>
                                        )}
                                    </div>
                                ))}
                                {dayAppointments.length > 2 && (
                                    <span className="text-[9px] font-bold text-blue-600 px-1">+{dayAppointments.length - 2} more</span>
                                )}
                                {/* Show free slot times (up to 3) */}
                                {dayAvailSlots.slice(0, 3).map(slot => (
                                    <div key={slot.id || slot.start_time} className="px-1.5 py-0.5 bg-green-200 text-green-800 text-[9px] font-bold rounded truncate">
                                        {format(new Date(slot.start_time), 'h:mm a')} - {format(new Date(slot.end_time), 'h:mm a')}
                                    </div>
                                ))}
                                {dayAvailSlots.length > 3 && (
                                    <span className="text-[9px] font-bold text-green-600 px-1">+{dayAvailSlots.length - 3} slots</span>
                                )}
                                {!hasAvailability && !hasAppointments && (
                                    <span className="inline-block px-1.5 py-0.5 bg-red-100 text-red-800 text-[9px] font-bold rounded-full">Busy</span>
                                )}
                            </div>
                        )}
                    </div>
                );
                day = addDays(day, 1);
            }
            rows.push(<div className="grid grid-cols-7" key={day.toISOString()}>{days}</div>);
            days = [];
        }

        return (
            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                <div className="grid grid-cols-7 bg-slate-50 border-b border-slate-200">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                        <div key={d} className="p-2 text-center text-xs font-bold text-slate-500 uppercase">{d}</div>
                    ))}
                </div>
                {rows}
            </div>
        );
    };

    const renderTimeGrid = () => {
        const gridStart = viewMode === 'week' ? startOfWeek(currentDate) : startOfDay(currentDate);
        const daysToShow = viewMode === 'week' ? eachDayOfInterval({ start: gridStart, end: addDays(gridStart, 6) }) : [startOfDay(currentDate)];

        // Half-hour slots: 8:00 AM to 7:30 PM = 24 slots
        const halfHourSlots = Array.from({ length: 24 }, (_, i) => ({
            hour: Math.floor(i / 2) + 8,
            minute: (i % 2) * 30,
        }));

        const formatSlotLabel = (hour: number, minute: number) => {
            const suffix = hour >= 12 ? 'PM' : 'AM';
            const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
            return `${displayHour}:${minute.toString().padStart(2, '0')} ${suffix}`;
        };

        return (
            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm bg-white overflow-x-auto">
                <div className="grid grid-cols-[70px_auto] divide-x divide-slate-200 min-w-[600px]">

                    {/* Time Labels */}
                    <div className="divide-y divide-slate-100 bg-slate-50">
                        <div className="h-10 border-b border-slate-200"></div>
                        {halfHourSlots.map((slot, idx) => (
                            <div key={idx} className="h-10 flex items-center justify-center text-[10px] font-bold text-slate-400">
                                {formatSlotLabel(slot.hour, slot.minute)}
                            </div>
                        ))}
                    </div>

                    {/* Days Columns */}
                    <div className={`grid ${viewMode === 'week' ? 'grid-cols-7' : 'grid-cols-1'} divide-x divide-slate-200`}>
                        {daysToShow.map(dayObj => {
                            const dayKey = dayObj.toISOString();
                            return (
                                <div key={dayKey}>
                                    <div className={`h-10 border-b border-slate-200 flex items-center justify-center text-sm font-bold
                                        ${isSameDay(dayObj, new Date()) ? 'bg-blue-50 text-blue-600' : 'bg-slate-50 text-slate-700'}`}>
                                        {format(dayObj, 'EEE d')}
                                    </div>

                                    <div className="divide-y divide-slate-100">
                                        {halfHourSlots.map((slot, idx) => {
                                            const slotStart = new Date(dayObj);
                                            slotStart.setHours(slot.hour, slot.minute, 0, 0);
                                            const slotEnd = new Date(dayObj);
                                            slotEnd.setHours(slot.hour, slot.minute + 30, 0, 0);

                                            const isFree = isSlotFree(slotStart);

                                            // Find appointment in this slot
                                            const appt = enrichedAppointments.find(a => {
                                                const aDate = new Date(a.date);
                                                return isSameDay(aDate, dayObj) &&
                                                    aDate.getHours() === slot.hour &&
                                                    aDate.getMinutes() >= slot.minute &&
                                                    aDate.getMinutes() < slot.minute + 30;
                                            });

                                            let bgClass = isFree
                                                ? "bg-green-200 hover:bg-green-300"
                                                : "bg-red-200 hover:bg-red-300";

                                            const isAdmin = ['admin', 'superadmin'].includes(role);
                                            const isDisabled = isAdmin && !isFree;

                                            return (
                                                <div
                                                    key={idx}
                                                    className={`h-10 relative transition-colors border-b border-slate-100 last:border-0
                                                        ${bgClass}
                                                        ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                                                    `}
                                                    onClick={() => {
                                                        if (role === 'lawyer') {
                                                            toggleAvailability(slotStart, slotEnd);
                                                        } else if (isAdmin && isFree) {
                                                            if (onDateClick) onDateClick(slotStart);
                                                        }
                                                    }}
                                                >
                                                    {appt && (
                                                        <div className="absolute inset-0.5 bg-blue-600 rounded-md text-white text-[10px] font-bold p-1 overflow-hidden cursor-pointer flex items-center gap-1 shadow-md shadow-blue-200"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                if (onAppointmentClick) onAppointmentClick(appt);
                                                            }}
                                                        >
                                                            <span>{format(new Date(appt.date), 'h:mm a')}</span>
                                                            {appt.plaintiff_display_id && (
                                                                <span className="bg-blue-500 px-1 rounded">
                                                                    {appt.plaintiff_display_id}
                                                                </span>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            {renderHeader()}
            {viewMode === 'month' ? renderMonth() : renderTimeGrid()}
        </div>
    );
}
