'use server';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';


// Helper: verify the caller is an admin or superadmin
async function verifyAdmin() {
    const supabase = await createClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) throw new Error('Unauthorized: Not logged in.');

    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

    if (!profile || !['admin', 'superadmin'].includes(profile.role)) {
        throw new Error('Unauthorized: Admin access required.');
    }
    return { user, role: profile.role };
}

// Helper: verify the caller is the assigned lawyer OR an admin
async function verifyLawyerOrAdmin(plaintiffId: string) {
    const supabase = await createClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) throw new Error('Unauthorized: Not logged in.');

    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

    if (!profile) throw new Error('Unauthorized: No profile.');

    if (['admin', 'superadmin'].includes(profile.role)) {
        return { user, role: profile.role };
    }

    if (profile.role === 'lawyer') {
        // Verify this lawyer is assigned to the plaintiff
        const { data: plaintiff } = await supabase
            .from('plaintiffs')
            .select('assigned_lawyer')
            .eq('id', plaintiffId)
            .single();

        if (plaintiff?.assigned_lawyer === user.id) {
            return { user, role: profile.role };
        }
    }

    throw new Error('Unauthorized: You do not have access to this plaintiff.');
}

export async function deletePlaintiff(plaintiffId: string) {
    try {
        await verifyAdmin();
        const adminClient = createAdminClient();

        const { error } = await adminClient
            .from('plaintiffs')
            .delete()
            .eq('id', plaintiffId);

        if (error) throw error;

        revalidatePath('/admin/plaintiffs');
        revalidatePath('/admin/my-plaintiffs');
        return { success: true };
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Operation failed.';
        return { success: false, error: message };
    }
}

export async function updatePlaintiff(plaintiffId: string, updates: Record<string, any>) {
    try {
        await verifyLawyerOrAdmin(plaintiffId);

        // Sanitize: only allow known safe fields
        const allowedFields = [
            'first_name', 'last_name', 'phone', 'email', 'zip_code', 'state',
            'status', 'case_type', 'listing_price', 'notes',
            'questionnaire_type', 'questionnaire_data',
            'sale_data', 'sell_data', 'work_data', 'documents',
            'plaintiff_evaluation', 'assigned_lawyer', 'assigned_recruiter',
        ];

        const sanitized: Record<string, any> = {};
        for (const key of allowedFields) {
            if (key in updates) {
                sanitized[key] = updates[key];
            }
        }

        if (Object.keys(sanitized).length === 0) {
            return { success: false, error: 'No valid fields to update.' };
        }

        const supabase = await createClient();
        const { error } = await supabase
            .from('plaintiffs')
            .update(sanitized)
            .eq('id', plaintiffId);

        if (error) throw error;

        revalidatePath(`/admin/plaintiffs/${plaintiffId}`);
        return { success: true };
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Operation failed.';
        return { success: false, error: message };
    }
}
