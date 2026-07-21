'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Plaintiff, UserRole, PlaintiffStatus, CaseType } from '@/types';
import { useAuth } from '@/context/AuthProvider';
import { Plus, Search, Filter, X } from 'lucide-react';
import PlaintiffTable from '@/components/admin/PlaintiffTable';
import { useRouter } from 'next/navigation';

const STATUS_OPTIONS: PlaintiffStatus[] = [
  'Lead', 'Left Message 1', 'Left Message 2', 'Left Message 3',
  'Left Message 4', 'Left Final Message', 'Not Interested',
  'Call Completed', 'Ready for Sale', 'Sent to Prospective Buyer',
  'Sold', 'Statute of Limitations', 'Dead', 'Workers Comp Sold',
  'Workers Comp Ready for Sale', 'Lead Buyer Ready for Sale',
  'Lead Buyer Sale Failed', 'No Claim'
];

const CASE_TYPE_OPTIONS: CaseType[] = ['Wrongful Termination', 'Workers Comp', 'Wage and Hour', 'Personal Injury'];

export default function PlaintiffListPage() {
  const { role: authRole } = useAuth();
  const [plaintiffs, setPlaintiffs] = useState<Plaintiff[]>([]);
  const [loading, setLoading] = useState(true);
  const role = (authRole || 'admin') as UserRole;
  const [creating, setCreating] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [filterCaseType, setFilterCaseType] = useState<string>('');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');
  const [filterBuyStatus, setFilterBuyStatus] = useState('');
  const [filterIntake, setFilterIntake] = useState('');

  useEffect(() => {
    fetchPlaintiffs();
  }, []);

  const fetchPlaintiffs = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('plaintiffs')
      .select('id, display_id, created_at, first_name, last_name, email, phone, status, case_type, listing_price, sold_price, sold_date, completed_appointment, buy_status')
      .order('created_at', { ascending: false });

    if (data) setPlaintiffs(data as Plaintiff[]);
    setLoading(false);
  };

  const handleCreateNewPlaintiff = async () => {
    setCreating(true);
    const { data, error } = await supabase.from('plaintiffs').insert({
      first_name: 'New',
      last_name: 'Plaintiff',
      status: 'Lead',
      case_type: 'Unknown',
      email: `temp-${Date.now()}@example.com`,
      phone: '000-000-0000'
    }).select().single();

    if (data) {
      router.push(`/admin/plaintiffs/${data.id}`);
    } else {
      alert('Error creating plaintiff: ' + error?.message);
      setCreating(false);
    }
  };

  // Filter Logic
  const filteredList = plaintiffs.filter(p => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch =
      (p.first_name?.toLowerCase().includes(searchLower)) ||
      (p.last_name?.toLowerCase().includes(searchLower)) ||
      (p.email?.toLowerCase().includes(searchLower)) ||
      (p.phone?.includes(searchTerm)) ||
      (p.display_id?.toLowerCase().includes(searchLower));

    if (!matchesSearch) return false;

    if (filterStatus && p.status !== filterStatus) return false;
    if (filterCaseType && p.case_type !== filterCaseType) return false;

    if (filterDateFrom) {
      if (new Date(p.created_at) < new Date(filterDateFrom)) return false;
    }
    if (filterDateTo) {
      const endDate = new Date(filterDateTo);
      endDate.setDate(endDate.getDate() + 1);
      if (new Date(p.created_at) >= endDate) return false;
    }

    if (filterBuyStatus) {
      const isSold = !!p.sold_date;
      if (filterBuyStatus === 'sold' && !isSold) return false;
      if (filterBuyStatus === 'available' && isSold) return false;
    }

    if (filterIntake) {
      if (filterIntake === 'yes' && !p.completed_appointment) return false;
      if (filterIntake === 'no' && p.completed_appointment) return false;
    }

    return true;
  });

  const activeFilterCount = [filterStatus, filterCaseType, filterDateFrom, filterDateTo, filterBuyStatus, filterIntake].filter(Boolean).length;

  const clearFilters = () => {
    setFilterStatus('');
    setFilterCaseType('');
    setFilterDateFrom('');
    setFilterDateTo('');
    setFilterBuyStatus('');
    setFilterIntake('');
  };

  return (
    <div className="space-y-6">

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Plaintiffs Registry</h1>
          <p className="text-slate-500">Manage and track all plaintiff cases.</p>
        </div>
        <div className="flex items-center gap-3">
          {['admin', 'superadmin'].includes(role) && (
            <button
              onClick={handleCreateNewPlaintiff}
              disabled={creating}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20 disabled:opacity-50"
            >
              {creating ? (
                <><span className="animate-spin">⏳</span> Creating...</>
              ) : (
                <><Plus size={18} /> Create Plaintiff</>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Search + Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search by name, email, phone, or ID (TR-...)..."
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 py-2 border rounded-lg flex items-center gap-2 font-bold text-sm transition-colors ${showFilters || activeFilterCount > 0
              ? 'bg-blue-600 text-white border-blue-600'
              : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
          >
            <Filter size={16} /> Filters
            {activeFilterCount > 0 && (
              <span className="bg-white text-blue-600 text-xs font-bold px-1.5 py-0.5 rounded-full">{activeFilterCount}</span>
            )}
          </button>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <div className="flex flex-wrap gap-4 pt-3 border-t border-slate-100">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Status</label>
              <select
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}
              >
                <option value="">All Statuses</option>
                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Case Type</label>
              <select
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={filterCaseType}
                onChange={e => setFilterCaseType(e.target.value)}
              >
                <option value="">All Case Types</option>
                {CASE_TYPE_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="flex-1 min-w-[160px]">
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Date From</label>
              <input
                type="date"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={filterDateFrom}
                onChange={e => setFilterDateFrom(e.target.value)}
              />
            </div>
            <div className="flex-1 min-w-[160px]">
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Date To</label>
              <input
                type="date"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={filterDateTo}
                onChange={e => setFilterDateTo(e.target.value)}
              />
            </div>
            <div className="flex-1 min-w-[160px]">
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Buy Status</label>
              <select
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={filterBuyStatus}
                onChange={e => setFilterBuyStatus(e.target.value)}
              >
                <option value="">All</option>
                <option value="available">Available</option>
                <option value="sold">Sold</option>
              </select>
            </div>
            <div className="flex-1 min-w-[160px]">
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Completed Intake</label>
              <select
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={filterIntake}
                onChange={e => setFilterIntake(e.target.value)}
              >
                <option value="">All</option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </div>
            {activeFilterCount > 0 && (
              <div className="flex items-end">
                <button onClick={clearFilters} className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg text-sm font-bold flex items-center gap-1">
                  <X size={14} /> Clear
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <PlaintiffTable plaintiffs={filteredList} role={role} loading={loading} />

    </div>
  );
}