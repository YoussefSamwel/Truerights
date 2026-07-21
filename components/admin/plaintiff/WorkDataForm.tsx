'use client';
import { Plaintiff, UserRole } from '@/types';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

interface Props {
    plaintiff: Plaintiff;
    role: UserRole;
}

export default function WorkDataForm({ plaintiff, role }: Props) {
    const [data, setData] = useState(plaintiff); // In reality this might be mixed with questionnaire_data or top level fields
    // For this prototype, we'll store it in the questionnaire_data JSONB to avoid schema migration overhead for now, 
    // or assume we have columns. Let's use the JSONB 'questionnaire_data' for flexible fields for now.

    const [answers, setAnswers] = useState<Record<string, any>>((plaintiff as any).questionnaire_data || {});
    const [saving, setSaving] = useState(false);
    const supabase = createClient();

    const updateField = (key: string, value: any) => {
        setAnswers(prev => ({ ...prev, [key]: value }));
    };

    const handleSave = async () => {
        setSaving(true);
        await supabase.from('plaintiffs').update({ questionnaire_data: answers }).eq('id', plaintiff.id);
        setSaving(false);
        alert('Work data saved.');
    };

    return (
        <div className="space-y-6 max-w-4xl">
            <h3 className="text-lg font-bold text-slate-800 border-b pb-4 mb-4">Employment Details</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Company Name</label>
                    <input
                        type="text"
                        className="w-full px-3 py-2 border rounded-lg"
                        value={answers['company_name'] || ''}
                        onChange={e => updateField('company_name', e.target.value)}
                    />
                </div>
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Job Title</label>
                    <input
                        type="text"
                        className="w-full px-3 py-2 border rounded-lg"
                        value={answers['job_title'] || ''}
                        onChange={e => updateField('job_title', e.target.value)}
                    />
                </div>

                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Start Date</label>
                    <input
                        type="date"
                        className="w-full px-3 py-2 border rounded-lg"
                        value={answers['work_start_date'] || ''}
                        onChange={e => updateField('work_start_date', e.target.value)}
                    />
                </div>
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">End Date</label>
                    <input
                        type="date"
                        className="w-full px-3 py-2 border rounded-lg"
                        value={answers['work_end_date'] || ''}
                        onChange={e => updateField('work_end_date', e.target.value)}
                    />
                </div>

                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Wage / Salary</label>
                    <input
                        type="text"
                        className="w-full px-3 py-2 border rounded-lg"
                        placeholder="e.g. $25/hr or $60k/yr"
                        value={answers['wage'] || ''}
                        onChange={e => updateField('wage', e.target.value)}
                    />
                </div>

                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Employment Status</label>
                    <select
                        className="w-full px-3 py-2 border rounded-lg"
                        value={answers['employment_status'] || ''}
                        onChange={e => updateField('employment_status', e.target.value)}
                    >
                        <option value="">Select...</option>
                        <option value="W2">Employee (W2)</option>
                        <option value="1099">Contractor (1099)</option>
                    </select>
                </div>
            </div>

            <div className="flex justify-end pt-4">
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 disabled:opacity-50"
                >
                    {saving ? 'Saving...' : 'Save Work Data'}
                </button>
            </div>
        </div>
    );
}
