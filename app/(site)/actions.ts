'use server';

import { createAdminClient } from '@/lib/supabase/admin';
import { headers } from 'next/headers';
import { DEMO_MODE } from '@/lib/constants';

// ─── Rate Limiter (in-memory, per-server instance) ───
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_MAX = 5;          // max submissions per window
const RATE_LIMIT_WINDOW_MS = 3600000; // 1 hour

function checkRateLimit(ip: string): boolean {
    const now = Date.now();
    const entry = rateLimitMap.get(ip);
    if (!entry || now > entry.resetAt) {
        rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
        return true;
    }
    if (entry.count >= RATE_LIMIT_MAX) return false;
    entry.count++;
    return true;
}

// ─── Sanitization Helpers ───
function sanitize(value: unknown, maxLength = 500): string {
    if (typeof value !== 'string') return '';
    return value
        .trim()
        .replace(/<[^>]*>/g, '')      // strip HTML tags
        .replace(/[<>"'`;]/g, '')     // strip dangerous chars
        .slice(0, maxLength);
}

function isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

function isValidPhone(phone: string): boolean {
    // Allow digits, spaces, dashes, parens, and optional leading +
    return /^[+]?[\d\s\-().]{7,20}$/.test(phone);
}

function isValidZip(zip: string): boolean {
    return /^\d{5}(-\d{4})?$/.test(zip);
}

export async function submitIntake(formData: any) {
    try {
        // ── Rate Limiting ──
        const headerStore = await headers();
        const ip = headerStore.get('x-forwarded-for')?.split(',')[0]?.trim()
            || headerStore.get('x-real-ip')
            || 'unknown';

        // Demo mode keeps the form freely re-submittable for walkthroughs.
        if (!DEMO_MODE && !checkRateLimit(ip)) {
            return { success: false, error: 'Too many submissions. Please try again later or call us directly.' };
        }

        // ── Input Validation ──
        const firstName = sanitize(formData.firstName, 100);
        const lastName = sanitize(formData.lastName, 100);
        const email = sanitize(formData.email, 254);
        const phone = sanitize(formData.phone, 20);
        const zip = sanitize(formData.zip, 10);

        if (!firstName || !lastName) {
            return { success: false, error: 'First name and last name are required.' };
        }
        if (!email || !isValidEmail(email)) {
            return { success: false, error: 'A valid email address is required.' };
        }
        if (!phone || !isValidPhone(phone)) {
            return { success: false, error: 'A valid phone number is required.' };
        }
        if (!zip || !isValidZip(zip)) {
            return { success: false, error: 'A valid US zip code is required.' };
        }

        // ── Sanitize remaining fields ──
        const fired = sanitize(formData.fired, 50);
        const timeframe = sanitize(formData.timeframe, 100);
        const companyType = sanitize(formData.companyType, 100);
        const companySize = sanitize(formData.companySize, 100);
        const willingToHire = sanitize(formData.willingToHire, 50);
        const employmentStatus = sanitize(formData.employmentStatus, 100);
        const appCompany = sanitize(formData.appCompany, 200);
        const tenure = sanitize(formData.tenure, 100);

        // ── Build Data ──
        const is1099 = employmentStatus === 'independent-contractor';
        const questionnaireType = is1099 ? '1099' : 'Employment Law';
        const prefix = is1099 ? '1099' : 'el';

        const sectorMap: Record<string, string> = {
            'Private company or business': 'Private',
            'Government agency': 'Government',
            'Union job': 'Union',
        };

        const questionnaireData: Record<string, any> = {
            [`${prefix}_fired`]: fired,
            [`${prefix}_fired_time`]: timeframe,
            [`${prefix}_company_size`]: companySize,
            [`${prefix}_status`]: employmentStatus === 'employee' ? 'Employee (W-2)' : 'Independent Contractor',
            [`${prefix}_tenure`]: tenure,
            [`${prefix}_sector`]: sectorMap[companyType] || 'Other',
            zip_code: zip,
            ...(is1099 && appCompany ? { '1099_app_company': appCompany } : {}),
            _intake_raw: {
                fired, timeframe, companyType, companySize,
                willingToHire, employmentStatus,
                appCompany: appCompany || null, tenure,
            }
        };

        try {
            const adminClient = createAdminClient();

            const { data: plaintiff, error } = await adminClient
                .from('plaintiffs')
                .insert({
                    status: 'Lead',
                    case_type: 'Unknown',
                    first_name: firstName,
                    last_name: lastName,
                    phone: phone,
                    email: email,
                    zip_code: zip,
                    state: 'CA',
                    questionnaire_type: questionnaireType,
                    questionnaire_data: questionnaireData,
                })
                .select()
                .single();

            if (error || !plaintiff) {
                throw new Error('Could not save your information.');
            }

            return { success: true, id: plaintiff.id };

        } catch (dbErr: unknown) {
            // In demo mode the lead is not persisted, but the visitor still
            // gets the full confirmation experience.
            if (DEMO_MODE) {
                console.warn('[demo mode] intake not persisted:', dbErr);
                return { success: true, id: `demo-${Date.now()}` };
            }
            throw dbErr;
        }

    } catch (err: unknown) {
        if (DEMO_MODE) {
            console.warn('[demo mode] intake fell back to success:', err);
            return { success: true, id: `demo-${Date.now()}` };
        }
        return { success: false, error: 'System busy. Please call us.' };
    }
}

