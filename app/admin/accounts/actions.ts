'use server';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';
import { UserRole } from '@/types';

interface ActionResult {
    error?: string;
    success?: boolean;
}

export async function createUser(prevState: ActionResult | null, formData: FormData) {
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const role = formData.get('role') as UserRole;

    try {
        // 1. Verify Permission: Ensure the current user is an Admin or Superadmin
        const supabase = await createClient();
        const { data: { user }, error: userError } = await supabase.auth.getUser();

        if (userError || !user) {
            return { error: 'Unauthorized: You must be logged in.' };
        }

        // Check the caller's role from the profiles table
        const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .single();

        if (!profile || !['admin', 'superadmin'].includes(profile.role)) {
            return { error: 'Unauthorized: Only Admins can create users.' };
        }

        // 2. Create the User via Admin Clean (Service Role)
        const adminClient = createAdminClient();

        const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
            email,
            password,
            email_confirm: true, // Auto-confirm the email
            user_metadata: { role }
        });

        if (authError) {
            return { error: `Failed to create auth user: ${authError.message}` };
        }

        if (!authData.user) {
            return { error: 'User creation failed unexpectedly.' };
        }

        // 3. Create the Profile
        const { error: profileError } = await adminClient
            .from('profiles')
            .insert({
                id: authData.user.id,
                email: email,
                role: role,
                account_status: 'active',
                first_name: 'New',
                last_name: 'User',
                status: 'offline'
            });

        if (profileError) {
            return { error: `User created but profile failed: ${profileError.message}` };
        }

        revalidatePath('/admin/accounts');
        return { success: true, message: 'User created successfully.' };

    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'An unexpected error occurred.';
        return { error: message };
    }
}

export async function toggleBanUser(targetUserId: string, currentStatus: string) {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Unauthorized");

        const { data: currentUserProfile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
        if (!currentUserProfile) throw new Error("Profile not found");

        const { data: targetProfile } = await supabase.from('profiles').select('role').eq('id', targetUserId).single();
        if (!targetProfile) throw new Error("Target user not found");

        // Rules:
        // 1. Superadmin cannot be banned.
        if (targetProfile.role === 'superadmin') throw new Error("Cannot ban the Superadmin.");

        // 2. Admins can ban others, but not Superadmins (handled above). 
        // 3. Admins cannot ban other Admins? (Draft: "admins could ban or delete any kind of accounts exept admins accounts and superadmin account")
        if (currentUserProfile.role === 'admin' && targetProfile.role === 'admin') {
            throw new Error("Admins cannot ban other Admins.");
        }

        // 4. Only Superadmin/Admin can ban.
        if (!['superadmin', 'admin'].includes(currentUserProfile.role)) throw new Error("Unauthorized");

        const adminClient = createAdminClient();

        const newStatus = currentStatus === 'active' ? 'banned' : 'active';

        // Update Profile Status
        const { error } = await adminClient
            .from('profiles')
            .update({ account_status: newStatus })
            .eq('id', targetUserId);

        if (error) throw error;

        // Optionally: Ban in Auth (so they can't login even if profile is checked later)
        if (newStatus === 'banned') {
            await adminClient.auth.admin.updateUserById(targetUserId, { ban_duration: '876000h' }); // 100 years
        } else {
            await adminClient.auth.admin.updateUserById(targetUserId, { ban_duration: '0' }); // Unban
        }

        revalidatePath('/admin/accounts');
        return { success: true };

    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Operation failed.';
        return { success: false, error: message };
    }
}

export async function deleteUser(targetUserId: string) {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Unauthorized");

        const { data: currentUserProfile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
        if (!currentUserProfile) throw new Error("Profile not found");

        const { data: targetProfile } = await supabase.from('profiles').select('role').eq('id', targetUserId).single();
        if (!targetProfile) throw new Error("Target user not found");

        // Rules:
        // 1. Superadmin cannot be deleted.
        if (targetProfile.role === 'superadmin') throw new Error("Cannot delete the Superadmin.");

        // 2. Admin cannot delete other Admins.
        if (currentUserProfile.role === 'admin' && targetProfile.role === 'admin') {
            throw new Error("Admins cannot delete other Admins.");
        }

        if (!['superadmin', 'admin'].includes(currentUserProfile.role)) throw new Error("Unauthorized");

        // Cannot delete self
        if (targetUserId === user.id) throw new Error("Cannot delete your own account.");

        const adminClient = createAdminClient();

        // Delete from Auth (cascades to Profile usually if set up, but let's be sure)
        const { error } = await adminClient.auth.admin.deleteUser(targetUserId);

        if (error) throw error;

        // Manually delete profile just in case cascade isn't set
        await adminClient.from('profiles').delete().eq('id', targetUserId);

        revalidatePath('/admin/accounts');
        return { success: true };

    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Operation failed.';
        return { success: false, error: message };
    }
}

export async function changeUserPassword(targetUserId: string, newPassword: string) {
    try {
        if (!newPassword || newPassword.length < 6) {
            return { success: false, error: 'Password must be at least 6 characters.' };
        }

        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Unauthorized");

        const { data: currentUserProfile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
        if (!currentUserProfile) throw new Error("Profile not found");

        // Only superadmin can change passwords
        if (currentUserProfile.role !== 'superadmin') {
            return { success: false, error: 'Only Superadmin can change user passwords.' };
        }

        const adminClient = createAdminClient();
        const { error } = await adminClient.auth.admin.updateUserById(targetUserId, {
            password: newPassword,
        });

        if (error) throw error;

        return { success: true };
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Failed to change password.';
        return { success: false, error: message };
    }
}
