'use client';
import { Plaintiff, UserRole } from '@/types';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

interface Props {
    plaintiff: Plaintiff;
    role: UserRole;
}

export default function PersonalDataForm({ plaintiff, role }: Props) {
    const [data, setData] = useState(plaintiff);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    const canEdit = ['admin', 'superadmin'].includes(role);
    const supabase = createClient();

    const handleChange = (field: keyof Plaintiff, value: string) => {
        if (!canEdit) return;
        setData(prev => ({ ...prev, [field]: value }));
    };

    const handleSave = async () => {
        setSaving(true);
        setMessage('');

        const { error } = await supabase
            .from('plaintiffs')
            .update({
                first_name: data.first_name,
                last_name: data.last_name,
                email: data.email,
                phone: data.phone,
                zip_code: data.zip_code,
                state: data.state,
                city: data.city,
                address: data.address,
                plaintiff_evaluation: data.plaintiff_evaluation,
                job_title: data.job_title,
                company_name: data.company_name,
                years_at_company: data.years_at_company,
                years_in_domain: data.years_in_domain
            })
            .eq('id', plaintiff.id);

        if (error) {
            setMessage('Error saving: ' + error.message);
        } else {
            setMessage('Saved successfully!');
            setTimeout(() => setMessage(''), 3000);
        }
        setSaving(false);
    };

    const renderInput = (label: string, field: keyof Plaintiff, type: string = 'text') => (
        <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">{label}</label>
            <input
                type={type}
                disabled={!canEdit}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50"
                value={(data[field] as string) || ''}
                onChange={e => handleChange(field, e.target.value)}
            />
        </div>
    );

    return (
        <div className="space-y-6 max-w-4xl">
            <div className="border-b pb-4 mb-4">
                <h3 className="text-lg font-bold text-slate-800">Personal Information</h3>
            </div>

            {message && (
                <p className={`font-bold mb-4 ${message.includes('Error') ? 'text-red-600' : 'text-green-600'}`}>
                    {message}
                </p>
            )}

            {/* Contact Info */}
            <div>
                <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">Contact</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {renderInput('First Name', 'first_name')}
                    {renderInput('Last Name', 'last_name')}
                    {renderInput('Email', 'email', 'email')}
                    {renderInput('Phone', 'phone', 'tel')}
                </div>
            </div>

            {/* Address */}
            <div>
                <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">Address</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {renderInput('Zip Code', 'zip_code')}
                    {renderInput('State', 'state')}
                    {renderInput('City', 'city')}
                    {renderInput('Street Address', 'address')}
                </div>
            </div>

            {/* Employment */}
            <div>
                <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">Employment</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {renderInput('Job Title', 'job_title')}
                    {renderInput('Company Name', 'company_name')}
                    {renderInput('Years at Company', 'years_at_company')}
                    {renderInput('Years in Domain', 'years_in_domain')}
                </div>
            </div>

            {/* Evaluation */}
            <div>
                <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">Evaluation</h4>
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Plaintiff Evaluation</label>
                    <textarea
                        disabled={!canEdit}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50 min-h-[100px]"
                        value={data.plaintiff_evaluation || ''}
                        onChange={e => handleChange('plaintiff_evaluation', e.target.value)}
                        placeholder="Enter evaluation notes..."
                    />
                </div>
            </div>

            {/* Save Button at Bottom */}
            {canEdit && (
                <div className="flex justify-end pt-4 border-t border-slate-200">
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 disabled:opacity-50"
                    >
                        {saving ? 'Saving...' : 'Save Personal Data'}
                    </button>
                </div>
            )}
        </div>
    );
}
