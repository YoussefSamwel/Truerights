'use client';

import { createContext, useContext, useEffect, useState, useCallback, useMemo, ReactNode } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import type { UserRole } from '@/types';

interface AuthContextType {
    userId: string | null;
    userEmail: string | null;
    role: UserRole | null;
    displayId: string | null;
    loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
    userId: null,
    userEmail: null,
    role: null,
    displayId: null,
    loading: true,
});

export function useAuth() {
    return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [userId, setUserId] = useState<string | null>(null);
    const [userEmail, setUserEmail] = useState<string | null>(null);
    const [role, setRole] = useState<UserRole | null>(null);
    const [displayId, setDisplayId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    const supabase = useMemo(() => createClient(), []);

    const fetchProfile = useCallback(async (uid: string) => {
        const { data: profile } = await supabase
            .from('profiles')
            .select('role, display_id, account_status')
            .eq('id', uid)
            .single();

        if (profile && profile.account_status === 'active') {
            setRole(profile.role as UserRole);
            setDisplayId(profile.display_id);
        } else {
            // Banned or no profile — sign out
            setRole(null);
            setDisplayId(null);
        }
    }, [supabase]);

    useEffect(() => {
        // 1. Get initial session
        const init = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setUserId(user.id);
                setUserEmail(user.email ?? null);
                await fetchProfile(user.id);
            }
            setLoading(false);
        };

        init();

        // 2. Listen for auth state changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (event: AuthChangeEvent, session: Session | null) => {
                if (event === 'SIGNED_OUT' || !session?.user) {
                    setUserId(null);
                    setUserEmail(null);
                    setRole(null);
                    setDisplayId(null);
                    setLoading(false);
                    return;
                }

                const user = session.user;
                setUserId(user.id);
                setUserEmail(user.email ?? null);
                await fetchProfile(user.id);
                setLoading(false);
            }
        );

        return () => {
            subscription.unsubscribe();
        };
    }, []);

    // 3. Activity heartbeat — update last_active_at every 2 minutes
    useEffect(() => {
        if (!userId) return;

        const updateActivity = async () => {
            await supabase.from('profiles').update({
                last_active_at: new Date().toISOString(),
                status: 'online',
            }).eq('id', userId);
        };

        updateActivity();
        const interval = setInterval(updateActivity, 2 * 60 * 1000);

        return () => clearInterval(interval);
    }, [userId]);

    return (
        <AuthContext.Provider value={{ userId, userEmail, role, displayId, loading }}>
            {children}
        </AuthContext.Provider>
    );
}
