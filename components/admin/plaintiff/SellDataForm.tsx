'use client';
import { useState, useEffect } from 'react';
import { Plaintiff, UserRole, UserProfile } from '@/types';
import { createClient } from '@/lib/supabase/client';
import { Save, Loader2, DollarSign, Calendar, UserCheck } from 'lucide-react';

export default function SellDataForm({ plaintiff, role }: { plaintiff: Plaintiff, role: UserRole }) {
    const [formData, setFormData] = useState({
        listing_price: plaintiff.listing_price || '',
        sold_date: plaintiff.sold_date ? new Date(plaintiff.sold_date).toISOString().split('T')[0] : '',
        purchased_by_id: plaintiff.purchased_by_id || '',
        status: plaintiff.status || '',
        buy_status: plaintiff.buy_status || '', // New
        sold_price: plaintiff.sold_price || '', // New
        sold_to_id: plaintiff.sold_to_id || '', // New
        purchased_by_lawyer_id: plaintiff.purchased_by_lawyer_id || '', // New
        sent_to_lawyer_date: plaintiff.sent_to_lawyer_date ? new Date(plaintiff.sent_to_lawyer_date).toISOString().split('T')[0] : '', // New
        case_type: plaintiff.case_type || '', // New (Edit)
        case_strength: plaintiff.case_strength || '' // New
    });
    const [profiles, setProfiles] = useState<UserProfile[]>([]);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    const supabase = createClient();
    const canEdit = ['admin', 'superadmin'].includes(role);

    useEffect(() => {
        const fetchProfiles = async () => {
            const { data } = await supabase.from('profiles').select('*');
            if (data) setProfiles(data as UserProfile[]);
        };
        fetchProfiles();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setMessage('');
    };

    const handleSave = async () => {
        setSaving(true);
        const updates: any = {
            listing_price: formData.listing_price ? parseFloat(formData.listing_price.toString()) : null,
            sold_date: formData.sold_date || null,
            purchased_by_id: formData.purchased_by_id || null,
            status: formData.status,
            buy_status: formData.buy_status,
            sold_price: formData.sold_price ? parseFloat(formData.sold_price.toString()) : null,
            sold_to_id: formData.sold_to_id || null,
            purchased_by_lawyer_id: formData.purchased_by_lawyer_id || null,
            sent_to_lawyer_date: formData.sent_to_lawyer_date || null,
            case_type: formData.case_type,
            case_strength: (formData as any).case_strength || null // New
        };

        // Auto-update to Sold if relevant fields are present logic can be here, but user asked for explicit "Buy Status" option

        const { error } = await supabase.from('plaintiffs').update(updates).eq('id', plaintiff.id);

        if (error) {
            setMessage('Error: ' + error.message);
        } else {
            setMessage('Saved successfully!');
        }
        setSaving(false);
    };

    if (!canEdit) return <div className="text-slate-500 italic">Only admins can manage sale data.</div>;

    const lawyers = profiles.filter(p => p.role === 'lawyer');
    const recruiters = profiles.filter(p => p.role === 'recruiter'); // If needed

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                {/* Listing Price */}
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1 flex items-center gap-1">
                        <DollarSign size={14} /> Listing Price
                    </label>
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">$</span>
                        <input
                            type="number"
                            name="listing_price"
                            value={formData.listing_price}
                            onChange={handleChange}
                            className="w-full pl-7 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="0.00"
                        />
                    </div>
                </div>

                {/* Buy Status */}
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Buy Status</label>
                    <select
                        name="buy_status"
                        value={formData.buy_status}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">-- Select --</option>
                        <option value="Available">Available</option>
                        <option value="Sold">Sold</option>
                    </select>
                </div>

                {/* Sold Price */}
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1 flex items-center gap-1">
                        <DollarSign size={14} /> Sold Price
                    </label>
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">$</span>
                        <input
                            type="number"
                            name="sold_price"
                            value={formData.sold_price}
                            onChange={handleChange}
                            className="w-full pl-7 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="0.00"
                        />
                    </div>
                </div>

                {/* Sold To (Any Profile?) - Assuming "Sold To" usually means who bought the LEAD (Recruiter/Lawyer) */}
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Sold To</label>
                    <select
                        name="sold_to_id"
                        value={formData.sold_to_id}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">-- Select Buyer --</option>
                        {profiles.filter(p => p.role === 'lawyer').map(p => (
                            <option key={p.id} value={p.id}>{p.email} ({p.role})</option>
                        ))}
                    </select>
                </div>

                {/* Purchased By Lawyer (Specifically Lawyer) */}
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Purchased By Lawyer</label>
                    <select
                        name="purchased_by_lawyer_id"
                        value={formData.purchased_by_lawyer_id}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">-- Select Lawyer --</option>
                        {lawyers.map(l => (
                            <option key={l.id} value={l.id}>{l.first_name} {l.last_name}</option>
                        ))}
                    </select>
                </div>

                {/* Sold Date */}
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1 flex items-center gap-1">
                        <Calendar size={14} /> Sold Date
                    </label>
                    <input
                        type="date"
                        name="sold_date"
                        value={formData.sold_date}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                {/* Date Sent to Lawyer */}
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1 flex items-center gap-1">
                        <Calendar size={14} /> Date Sent to Lawyer
                    </label>
                    <input
                        type="date"
                        name="sent_to_lawyer_date"
                        value={formData.sent_to_lawyer_date}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                {/* Case Type */}
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Case Type</label>
                    <select
                        name="case_type"
                        value={formData.case_type}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">-- Select --</option>
                        <option value="Wrongful Termination">Wrongful Termination</option>
                        <option value="Workers Comp">Workers Comp</option>
                        <option value="Personal Injury">Personal Injury</option>
                        <option value="Wage and Hour">Wage and Hour</option>
                    </select>
                </div>

                {/* Case Strength (New) */}
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Case Strength</label>
                    <select
                        name="case_strength"
                        value={(formData as any).case_strength || ''}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">-- Select (1-6) --</option>
                        <option value="1">1 - Weak</option>
                        <option value="2">2 - Fair</option>
                        <option value="3">3 - Good</option>
                        <option value="4">4 - Strong</option>
                        <option value="5">5 - Very Strong</option>
                        <option value="6">6 - Excellent</option>
                    </select>
                </div>

            </div>

            {/* Save Button */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <p className={`text-sm font-medium ${message.includes('Error') ? 'text-red-600' : 'text-green-600'}`}>{message}</p>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-green-600 text-white px-6 py-2.5 rounded-lg font-bold flex items-center gap-2 hover:bg-green-700 transition-colors shadow-lg shadow-green-200 disabled:opacity-70"
                >
                    {saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                    Update Sale Data
                </button>
            </div>
        </div>
    );
}
