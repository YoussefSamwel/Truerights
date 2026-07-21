'use client';

import { useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

export function useActivityTracker(userId: string | null) {
    const supabase = createClient();

    useEffect(() => {
        if (!userId) return;

        const updateActivity = async () => {
            await supabase.from('profiles').update({
                last_active_at: new Date().toISOString(),
                status: 'online'
            }).eq('id', userId);
        };

        updateActivity();
        const interval = setInterval(updateActivity, 2 * 60 * 1000);

        return () => clearInterval(interval);
    }, [userId]);
}
