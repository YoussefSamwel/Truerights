'use client';

import { useState, useEffect, Suspense } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter, useSearchParams } from 'next/navigation';
import { Lock, Loader2, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import Logo from '@/components/Logo';

const MAX_ATTEMPTS = 5;
const LOCKOUT_SECONDS = 60;

export default function LoginPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center"><Loader2 className="animate-spin text-white" size={32} /></div>}>
            <LoginForm />
        </Suspense>
    );
}

function LoginForm() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [failedAttempts, setFailedAttempts] = useState(0);
    const [lockoutUntil, setLockoutUntil] = useState<number | null>(null);
    const [cooldownRemaining, setCooldownRemaining] = useState(0);
    const router = useRouter();
    const searchParams = useSearchParams();
    const supabase = createClient();

    // Display error from redirect (e.g., banned user)
    useEffect(() => {
        const urlError = searchParams.get('error');
        if (urlError === 'account_suspended') {
            setError('Your account has been suspended. Please contact support.');
        }
    }, [searchParams]);

    // Cooldown timer
    useEffect(() => {
        if (!lockoutUntil) return;
        const interval = setInterval(() => {
            const remaining = Math.ceil((lockoutUntil - Date.now()) / 1000);
            if (remaining <= 0) {
                setLockoutUntil(null);
                setCooldownRemaining(0);
                setFailedAttempts(0);
                clearInterval(interval);
            } else {
                setCooldownRemaining(remaining);
            }
        }, 1000);
        return () => clearInterval(interval);
    }, [lockoutUntil]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();

        // Check lockout
        if (lockoutUntil && Date.now() < lockoutUntil) {
            setError(`Too many failed attempts. Try again in ${cooldownRemaining}s.`);
            return;
        }

        setLoading(true);
        setError('');

        // 1. Authenticate
        const { data: { user }, error: authError } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (authError) {
            const attempts = failedAttempts + 1;
            setFailedAttempts(attempts);
            if (attempts >= MAX_ATTEMPTS) {
                const lockUntil = Date.now() + LOCKOUT_SECONDS * 1000;
                setLockoutUntil(lockUntil);
                setError(`Account locked due to ${MAX_ATTEMPTS} failed attempts. Try again in ${LOCKOUT_SECONDS}s.`);
            } else {
                setError(`${authError.message} (${MAX_ATTEMPTS - attempts} attempts remaining)`);
            }
            setLoading(false);
            return;
        }

        // 2. Check Role & Account Status
        if (user) {
            const { data: profile, error: profileError } = await supabase
                .from('profiles')
                .select('role, account_status')
                .eq('id', user.id)
                .single();

            if (profileError || !profile) {
                setError("Account exists, but has no Role. Please contact the Developer.");
                setLoading(false);
            } else if (profile.account_status !== 'active') {
                // Account is banned/suspended — sign out immediately
                await supabase.auth.signOut();
                setError('Your account has been suspended. Please contact support.');
                setLoading(false);
            } else {
                // Reset failed attempts on successful login
                setFailedAttempts(0);
                setLoading(false);
                router.push('/admin');
                router.refresh();
            }
        }
    };

    return (
        <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden bg-[#0a0f1d]">

            {/* Premium Background: Mesh Gradient + Particles */}
            <div className="absolute inset-0 z-0">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/20 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/20 rounded-full blur-[120px]" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.05)_0%,transparent_70%)]" />

                {/* Decorative Grid */}
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03] mix-blend-overlay" />
            </div>

            <div className="relative z-10 w-full max-w-[1100px] mx-4">
                {/* Animated Glow Border Frame */}
                <div className="relative p-[1px] rounded-[2.5rem] bg-gradient-to-br from-blue-500/30 via-slate-700/50 to-indigo-500/30 shadow-2xl backdrop-blur-3xl">

                    <div className="relative bg-slate-950/80 rounded-[2.45rem] overflow-hidden flex flex-col md:flex-row min-h-[650px]">

                        {/* Left Side: Brand Experience */}
                        <div className="w-full md:w-5/12 p-12 text-white flex flex-col justify-between relative">
                            <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-transparent z-0" />

                            <div className="relative z-10">
                                <Logo
                                    href={null}
                                    tone="inverse"
                                    size={44}
                                    tagline="Secure Case Management"
                                    wordmarkClassName="text-2xl"
                                    className="mb-12"
                                />

                                <div className="space-y-6">
                                    <h2 className="text-5xl font-extrabold leading-[1.1] tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-blue-200">
                                        The Modern Standard for Legal Ops.
                                    </h2>
                                    <p className="text-slate-400 text-lg font-medium leading-relaxed max-w-sm">
                                        Intelligence, security, and precision in every case file. Empowering the next generation of legal teams.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Right Side: Login Interaction */}
                        <div className="w-full md:w-7/12 p-8 md:p-16 bg-white flex flex-col justify-center">
                            <div className="max-w-md mx-auto w-full">
                                <div className="mb-10 text-center md:text-left">
                                    <h3 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">Access Terminal</h3>
                                    <p className="text-slate-500 font-medium">Authentication required to proceed to secure area.</p>
                                </div>

                                <form onSubmit={handleLogin} className="space-y-6">
                                    <div className="space-y-2">
                                        <div className="flex justify-between items-center px-1">
                                            <label className="text-[11px] font-black uppercase tracking-widest text-slate-400">Email</label>
                                        </div>
                                        <div className="relative group">
                                            <input
                                                type="email"
                                                required
                                                placeholder="yourname@truerights.com"
                                                className="w-full pl-5 pr-12 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-bold"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                            />
                                            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 transition-colors group-focus-within:text-blue-500">
                                                {email.includes('@') ? <CheckCircle2 size={20} className="text-green-500" /> : <div className="w-5 h-5 border-2 border-current rounded-full opacity-20" />}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <div className="flex justify-between items-center px-1">
                                            <label className="text-[11px] font-black uppercase tracking-widest text-slate-400">Password</label>
                                            <a href="mailto:info@truerights.com?subject=Password%20Reset%20Request" className="text-[11px] font-bold text-blue-600 hover:text-blue-700">FORGOT?</a>
                                        </div>
                                        <div className="relative group">
                                            <input
                                                type="password"
                                                required
                                                placeholder="********"
                                                className="w-full pl-5 pr-12 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-bold"
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                            />
                                            <Lock className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 transition-colors group-focus-within:text-blue-500" size={20} />
                                        </div>
                                    </div>

                                    {error && (
                                        <div className="p-4 rounded-2xl bg-red-50 border-2 border-red-100 flex items-start gap-4 animate-shake">
                                            <div className="p-2 bg-red-500 rounded-lg shadow-lg shadow-red-200">
                                                <AlertCircle className="text-white" size={16} />
                                            </div>
                                            <div>
                                                <p className="text-[11px] font-black uppercase tracking-widest text-red-400">Denied</p>
                                                <p className="text-sm text-red-700 font-bold">{error}</p>
                                            </div>
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full bg-slate-950 hover:bg-slate-900 text-white font-black py-4 rounded-2xl shadow-2xl shadow-slate-300 hover:shadow-slate-400 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-3 group relative overflow-hidden"
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                        <span className="relative z-10 flex items-center gap-3">
                                            {loading ? (
                                                <Loader2 className="animate-spin text-white" size={22} />
                                            ) : (
                                                <>
                                                    <span>LOGIN</span>
                                                    <ArrowRight size={20} className="group-hover:translate-x-1.5 transition-transform" />
                                                </>
                                            )}
                                        </span>
                                    </button>
                                </form>

                                <p className="mt-12 text-center text-xs font-bold text-slate-400 uppercase tracking-widest">
                                    Secure Encryption
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}