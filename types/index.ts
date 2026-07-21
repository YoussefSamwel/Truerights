export type UserRole = 'admin' | 'superadmin' | 'lawyer' | 'recruiter';

export type AccountStatus = 'active' | 'banned';

export type PlaintiffStatus =
    | 'Lead'
    | 'Left Message 1'
    | 'Left Message 2'
    | 'Left Message 3'
    | 'Left Message 4'
    | 'Left Final Message'
    | 'Not Interested'
    | 'Call Completed'
    | 'No Claim'
    | 'Ready for Sale'
    | 'Sent to Prospective Buyer'
    | 'Sold'
    | 'Statute of Limitations'
    | 'Dead'
    | 'Workers Comp Sold'
    | 'Workers Comp Ready for Sale'
    | 'Lead Buyer Ready for Sale'
    | 'Lead Buyer Sale Failed';

export type CaseType = 'Unknown' | 'Wrongful Termination' | 'Workers Comp' | 'Wage and Hour' | 'Personal Injury';

export interface Plaintiff {
    id: string;
    display_id?: string;
    created_at: string;
    status: PlaintiffStatus;

    // Personal Data
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    address?: string;
    city?: string;
    state?: string;
    zip_code?: string;

    // Employment Data
    job_title?: string;
    company_name?: string;
    years_at_company?: string;
    years_in_domain?: string;

    // Case Data
    case_type: CaseType;
    questionnaire_type?: 'Workers Comp' | 'Employment Law' | '1099';
    questionnaire_data?: Record<string, any>; // JSONB storage for dynamic questions

    // Evaluation
    plaintiff_evaluation?: string; // '1'-'6'
    case_strength?: '1' | '2' | '3' | '4' | '5' | '6'; // NEW

    // Assignments
    assigned_recruiter_id?: string;
    assigned_lawyer_id?: string;

    // Marketplace
    is_w2_market?: boolean;
    is_1099_market?: boolean;
    is_wc_market?: boolean;
    is_worker_market?: boolean;
    listing_price?: number;

    // Sale Data
    sold_date?: string;
    sent_to_lawyer_date?: string;
    purchased_by_id?: string;
    buy_status?: string;
    sold_price?: number; // NEW
    sold_to_id?: string;
    purchased_by_lawyer_id?: string;
    completed_appointment?: boolean;
}

export interface UserProfile {
    id: string;
    display_id?: string;
    email: string;
    role: UserRole;
    account_status: AccountStatus;

    first_name?: string;
    last_name?: string;
    phone?: string;
    personal_email?: string;
    work_email?: string;

    company_name?: string;
    payment_way?: string;
    country?: string;
    state?: string;
    county?: string;

    leads_per_week?: number;
    interested_case_types?: CaseType[];

    last_active_at?: string;
    status?: 'online' | 'offline' | 'busy';
    created_at: string;
}

export interface Appointment {
    id: string;
    created_at: string;
    date: string;
    plaintiff_id?: string;
    // agent_id removed
    lawyer_id?: string;
    status: 'Scheduled' | 'Completed' | 'No Show' | 'Rescheduled';
    confirmation_status?: 'Appointment Confirmed' | 'Reschedule' | 'No Answer';
    notes?: string;
}

export interface PlaintiffNote {
    id: string;
    created_at: string;
    plaintiff_id: string;
    author_id: string;
    content: string;
}

export interface LawyerRequest {
    id: string;
    created_at: string;
    lawyer_id: string;
    plaintiff_id: string;
    status: 'pending' | 'approved' | 'rejected';
    message?: string;
    // Join fields
    profiles?: UserProfile;  // The lawyer
    plaintiffs?: Plaintiff;  // The case
}
