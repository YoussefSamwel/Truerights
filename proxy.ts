import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function proxy(request: NextRequest) {
    let response = NextResponse.next({
        request: { headers: request.headers },
    });

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return request.cookies.get(name)?.value;
                },
                set(name: string, value: string, options: CookieOptions) {
                    request.cookies.set({ name, value, ...options });
                    response = NextResponse.next({
                        request: { headers: request.headers },
                    });
                    response.cookies.set({ name, value, ...options });
                },
                remove(name: string, options: CookieOptions) {
                    request.cookies.set({ name, value: '', ...options });
                    response = NextResponse.next({
                        request: { headers: request.headers },
                    });
                    response.cookies.set({ name, value: '', ...options });
                },
            },
        }
    );

    // Refresh the session — this keeps the auth cookie alive
    const { data: { user } } = await supabase.auth.getUser();

    // Protect all /admin routes — redirect to login if not authenticated
    if (request.nextUrl.pathname.startsWith('/admin')) {
        if (!user) {
            const loginUrl = new URL('/login', request.url);
            return NextResponse.redirect(loginUrl);
        }

        // Check if user is banned
        const { data: profile } = await supabase
            .from('profiles')
            .select('account_status')
            .eq('id', user.id)
            .single();

        if (!profile || profile.account_status !== 'active') {
            // Sign out the banned user and redirect
            await supabase.auth.signOut();
            const loginUrl = new URL('/login', request.url);
            loginUrl.searchParams.set('error', 'account_suspended');
            return NextResponse.redirect(loginUrl);
        }
    }

    // Redirect authenticated users away from login page
    if (request.nextUrl.pathname === '/login' && user) {
        const adminUrl = new URL('/admin', request.url);
        return NextResponse.redirect(adminUrl);
    }

    return response;
}

export const config = {
    matcher: [
        /*
         * Match all request paths except:
         * - _next/static (static files)
         * - _next/image (image optimization)
         * - favicon.ico (favicon)
         * - public folder assets
         */
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
};
