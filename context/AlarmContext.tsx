'use client';
import React, { createContext, useContext, useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

interface AlarmContextType {
    alarmActive: boolean;
    stopAlarm: () => void;
}

const AlarmContext = createContext<AlarmContextType | undefined>(undefined);

export function AlarmProvider({ children, role }: { children: React.ReactNode, role: string | null }) {
    const [alarmActive, setAlarmActive] = useState(false);
    const supabase = createClient();

    const stopAlarm = () => {
        setAlarmActive(false);
    };

    // Subscribe to new plaintiff inserts (realtime)
    useEffect(() => {
        if (!role || !['superadmin', 'admin'].includes(role)) return;

        const channel = supabase
            .channel('new-leads-global')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'plaintiffs' }, () => {
                setAlarmActive(true);
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [role, supabase]);

    return (
        <AlarmContext.Provider value={{ alarmActive, stopAlarm }}>
            {children}
            {/* GLOBAL WARNING OVERLAY */}
            {alarmActive && (
                <div className="fixed inset-0 z-[9999] bg-red-600/90 flex items-center justify-center animate-pulse backdrop-blur-sm">
                    <div className="bg-white p-12 rounded-3xl text-center shadow-2xl border-4 border-white/20">
                        <h2 className="text-5xl font-black text-red-600 mb-6 tracking-tight">🚨 NEW LEAD DETECTED</h2>
                        <p className="text-xl text-gray-600 mb-8 font-medium">A new plaintiff has just entered the system.</p>
                        <button onClick={stopAlarm} className="bg-red-600 text-white px-10 py-5 text-2xl font-bold rounded-full hover:bg-red-700 shadow-xl transition-transform hover:scale-105 active:scale-95">
                            ACKNOWLEDGE &amp; VIEW
                        </button>
                    </div>
                </div>
            )}
        </AlarmContext.Provider>
    );
}

export function useAlarm() {
    const context = useContext(AlarmContext);
    if (context === undefined) {
        throw new Error('useAlarm must be used within an AlarmProvider');
    }
    return context;
}
