'use client';
import { useEffect, useState, use } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Plaintiff, UserRole } from '@/types';
import { ArrowLeft, Edit2, AlertOctagon, Trash2, Calendar, UserPlus, FileText } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthProvider';

// We'll create these components next
import PersonalDataForm from '@/components/admin/plaintiff/PersonalDataForm';
import CaseDataForm from '@/components/admin/plaintiff/CaseDataForm';
import StatusDataForm from '@/components/admin/plaintiff/StatusDataForm';
import WorkDataForm from '@/components/admin/plaintiff/WorkDataForm';
import MarketplaceDataForm from '@/components/admin/plaintiff/MarketplaceDataForm';
import SellDataForm from '@/components/admin/plaintiff/SellDataForm';
import ActionModals from '@/components/admin/plaintiff/ActionModals';
import { ShoppingBag, Loader2, XCircle } from 'lucide-react';

const RequestToBuyButton = ({ plaintiff, lawyerId }: { plaintiff: Plaintiff, lawyerId: string }) => {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [requestId, setRequestId] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    const checkStatus = async () => {
      const { data } = await supabase
        .from('lawyer_requests')
        .select('id, status')
        .eq('plaintiff_id', plaintiff.id)
        .eq('lawyer_id', lawyerId)
        .single();
      if (data) {
        setStatus(data.status);
        setRequestId(data.id);
      }
    };
    checkStatus();
  }, [plaintiff.id, lawyerId]);

  const handleRequest = async () => {
    if (!confirm('Send a request to buy this case?')) return;
    setLoading(true);
    const { data, error } = await supabase.from('lawyer_requests').insert({
      lawyer_id: lawyerId,
      plaintiff_id: plaintiff.id
    }).select('id').single();

    if (error) {
      alert('Error: ' + error.message);
    } else {
      setStatus('pending');
      if (data) setRequestId(data.id);
    }
    setLoading(false);
  };

  const handleCancel = async () => {
    if (!confirm('Cancel your request to buy this case?')) return;
    setLoading(true);
    const { error } = await supabase
      .from('lawyer_requests')
      .delete()
      .eq('id', requestId!);

    if (error) {
      alert('Error cancelling: ' + error.message);
    } else {
      setStatus(null);
      setRequestId(null);
    }
    setLoading(false);
  };

  if (status === 'approved') return <span className="bg-green-100 text-green-700 px-4 py-2 rounded-lg text-sm font-bold">Request Approved</span>;
  if (status === 'rejected') return <span className="bg-red-100 text-red-700 px-4 py-2 rounded-lg text-sm font-bold">Request Rejected</span>;

  if (status === 'pending') {
    return (
      <button
        onClick={handleCancel}
        disabled={loading}
        className="bg-yellow-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-yellow-600 transition-colors flex items-center gap-2 shadow-sm"
      >
        {loading ? <Loader2 size={16} className="animate-spin" /> : <XCircle size={16} />}
        Cancel Request
      </button>
    );
  }

  return (
    <button
      onClick={handleRequest}
      disabled={loading}
      className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-sm"
    >
      {loading ? <Loader2 size={16} className="animate-spin" /> : <ShoppingBag size={16} />}
      Request to Buy
    </button>
  );
};

export default function PlaintiffProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const [plaintiff, setPlaintiff] = useState<Plaintiff | null>(null);
  const { userId, role: authRole } = useAuth();
  const role = (authRole || 'admin') as UserRole;
  const [modalType, setModalType] = useState<'schedule_lawyer' | 'post_lawyer' | 'post_recruiter' | null>(null);

  const supabase = createClient();
  const router = useRouter();

  const isAssigned = plaintiff && userId ? (plaintiff.assigned_lawyer_id === userId || plaintiff.assigned_recruiter_id === userId) : false;

  const handleDeleteProfile = async () => {
    if (!confirm("Are you sure you want to PERMANENTLY DELETE this profile? This cannot be undone.")) return;

    const { error } = await supabase.from('plaintiffs').delete().eq('id', plaintiff?.id);
    if (error) {
      alert("Error deleting profile: " + error.message);
    } else {
      router.push('/admin/plaintiffs');
    }
  };

  const handleMakeInactive = async () => {
    if (!confirm("Make this profile inactive? (It will be hidden from website listings but kept in database)")) return;

    const { error } = await supabase
      .from('plaintiffs')
      .update({ status: 'Dead' }) // Assuming 'Dead' or equivalent status for Inactive
      .eq('id', plaintiff?.id);

    if (error) {
      alert("Error: " + error.message);
    } else {
      window.location.reload();
    }
  };

  const handlePostToMarket = async (market: 'worker' | 'w2' | '1099' | 'wc') => {
    if (!confirm(`Post this plaintiff to the ${market} marketplace?`)) return;

    const updates: any = {};
    if (market === 'worker') updates.is_worker_market = true;
    if (market === 'w2') updates.is_w2_market = true;
    if (market === '1099') updates.is_1099_market = true;
    if (market === 'wc') updates.is_wc_market = true;

    const { error } = await supabase
      .from('plaintiffs')
      .update(updates)
      .eq('id', plaintiff?.id);

    if (error) {
      alert("Error posting to marketplace: " + error.message);
    } else {
      alert("Posted to marketplace successfully!");
      window.location.reload();
    }
  };

  const handleRemoveFromMarket = async (market?: string) => {
    if (!market) {
      // Redundant safely but kept for type safety
      return;
    }
    if (!confirm(`Remove this plaintiff from the ${market} marketplace?`)) return;

    const updates: any = {};
    if (market === 'worker') updates.is_worker_market = false;
    if (market === 'w2') updates.is_w2_market = false;
    if (market === '1099') updates.is_1099_market = false;
    if (market === 'wc') updates.is_wc_market = false;

    const { error } = await supabase
      .from('plaintiffs')
      .update(updates)
      .eq('id', plaintiff?.id);

    if (error) {
      alert("Error removing from marketplace: " + error.message);
    } else {
      window.location.reload();
    }
  };

  useEffect(() => {
    const fetchPlaintiff = async () => {
      const { data } = await supabase.from('plaintiffs').select('*').eq('id', resolvedParams.id).single();
      if (data) {
        setPlaintiff(data as Plaintiff);
      }
    };
    fetchPlaintiff();
  }, [resolvedParams.id]);

  // Recalculate tabs when dependencies change
  const getTabs = () => {
    if (!plaintiff || !userId) return [];

    const isAssigned = plaintiff.assigned_lawyer_id === userId || plaintiff.assigned_recruiter_id === userId;

    // Core Logic
    if (['admin', 'superadmin'].includes(role)) {
      return [
        { id: 'personal', label: 'Personal Data' },
        { id: 'status', label: 'Status & History' },
        { id: 'case', label: 'Case Data' },
        { id: 'work', label: 'Work Data' },
        { id: 'market', label: 'Marketplace Info' },
      ];
    }

    if (role === 'lawyer') {
      if (isAssigned) {
        return [
          { id: 'personal', label: 'Personal Data' },
          { id: 'case', label: 'Case Data' },
        ];
      } else {
        return [
          { id: 'case', label: 'Case Data (Marketplace View)' },
        ];
      }
    }

    if (role === 'recruiter') {
      // Adjusted for recruiter logic
      if (isAssigned) {
        return [
          { id: 'personal', label: 'Personal Data' },
          { id: 'work', label: 'Work Data' },
        ];
      } else {
        return [
          { id: 'work', label: 'Work Data (Marketplace View)' },
        ];
      }
    }

    return [{ id: 'personal', label: 'Profile' }];
  };





  if (!plaintiff) return <div className="p-8 text-center text-slate-500">Loading Profile...</div>;


  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-col gap-5">
          {/* Top row: Back + Title */}
          <div className="flex items-center gap-4">
            <Link href="/admin/plaintiffs" className="p-2.5 hover:bg-slate-100 rounded-xl transition-colors border border-slate-200">
              <ArrowLeft size={18} className="text-slate-500" />
            </Link>
            <div className="flex-1">
              <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                Plaintiff #{plaintiff.display_id}
                {plaintiff.status === 'Dead' && <span className="text-[10px] bg-red-500 text-white px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">Inactive</span>}
              </h1>
              <p className="text-slate-400 text-xs font-medium mt-0.5">Created {new Date(plaintiff.created_at).toLocaleDateString()}</p>
            </div>

            {/* Lawyer Request Button */}
            {role === 'lawyer' && (
              <div className="flex items-center">
                <RequestToBuyButton plaintiff={plaintiff} lawyerId={userId!} />
              </div>
            )}
          </div>

          {/* Action Buttons Grid */}
          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Profile Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

              {/* 1. STATUS & DANGER */}
              <div className="space-y-2">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Status</p>
                <div className="flex flex-wrap gap-2">
                  {role === 'superadmin' && (
                    <button
                      onClick={handleDeleteProfile}
                      className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-red-50 text-red-600 border border-red-100 rounded-lg text-xs font-bold hover:bg-red-100 transition-colors"
                    >
                      <Trash2 size={14} /> Delete Profile
                    </button>
                  )}
                  {['admin', 'superadmin'].includes(role) && (
                    <button
                      onClick={handleMakeInactive}
                      className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-orange-50 text-orange-600 border border-orange-100 rounded-lg text-xs font-bold hover:bg-orange-100 transition-colors disabled:opacity-50"
                      disabled={plaintiff.status === 'Dead'}
                    >
                      <AlertOctagon size={14} /> {plaintiff.status === 'Dead' ? 'Inactive' : 'Make Inactive'}
                    </button>
                  )}
                </div>
              </div>

              {/* 2. ASSIGNMENTS */}
              {['admin', 'superadmin'].includes(role) && (
                <div className="space-y-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Assignments</p>
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => setModalType('post_lawyer')}
                      className="flex items-center justify-center gap-2 px-3 py-2 bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-bold hover:bg-slate-100 transition-colors"
                    >
                      <UserPlus size={14} /> Assign Lawyer
                    </button>
                    <button
                      onClick={() => setModalType('post_recruiter')}
                      className="flex items-center justify-center gap-2 px-3 py-2 bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-bold hover:bg-slate-100 transition-colors"
                    >
                      <UserPlus size={14} /> Assign Recruiter
                    </button>
                    <button
                      onClick={() => setModalType('schedule_lawyer')}
                      className="flex items-center justify-center gap-2 px-3 py-2 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-lg text-xs font-bold hover:bg-indigo-100 transition-colors"
                    >
                      <Calendar size={14} /> Schedule Lawyer
                    </button>
                  </div>
                </div>
              )}

              {/* 3. MARKETPLACE */}
              {['admin', 'superadmin'].includes(role) && (
                <div className="space-y-3 lg:col-span-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Marketplace Visibility</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {/* Worker */}
                    <div className="flex flex-col gap-1">
                      <button onClick={() => handlePostToMarket('worker')} className={`w-full px-2 py-2 rounded-lg text-[10px] font-bold border transition-colors ${plaintiff.is_worker_market ? 'bg-teal-600 text-white border-teal-600 shadow-sm' : 'bg-white text-teal-600 border-teal-200 hover:bg-teal-50'}`}>
                        {plaintiff.is_worker_market ? 'Posted to Workers' : 'Post to Workers'}
                      </button>
                      {plaintiff.is_worker_market && (
                        <button onClick={() => handleRemoveFromMarket('worker')} className="w-full px-2 py-1.5 bg-red-50 text-red-600 rounded border border-red-100 text-[10px] font-semibold hover:bg-red-100 flex items-center justify-center gap-1 transition-colors">
                          <Trash2 size={10} /> Remove
                        </button>
                      )}
                    </div>
                    {/* W2 */}
                    <div className="flex flex-col gap-1">
                      <button onClick={() => handlePostToMarket('w2')} className={`w-full px-2 py-2 rounded-lg text-[10px] font-bold border transition-colors ${plaintiff.is_w2_market ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm' : 'bg-white text-emerald-600 border-emerald-200 hover:bg-emerald-50'}`}>
                        {plaintiff.is_w2_market ? 'Posted to W2' : 'Post to W2'}
                      </button>
                      {plaintiff.is_w2_market && (
                        <button onClick={() => handleRemoveFromMarket('w2')} className="w-full px-2 py-1.5 bg-red-50 text-red-600 rounded border border-red-100 text-[10px] font-semibold hover:bg-red-100 flex items-center justify-center gap-1 transition-colors">
                          <Trash2 size={10} /> Remove
                        </button>
                      )}
                    </div>
                    {/* 1099 */}
                    <div className="flex flex-col gap-1">
                      <button onClick={() => handlePostToMarket('1099')} className={`w-full px-2 py-2 rounded-lg text-[10px] font-bold border transition-colors ${plaintiff.is_1099_market ? 'bg-green-600 text-white border-green-600 shadow-sm' : 'bg-white text-green-600 border-green-200 hover:bg-green-50'}`}>
                        {plaintiff.is_1099_market ? 'Posted to 1099' : 'Post to 1099'}
                      </button>
                      {plaintiff.is_1099_market && (
                        <button onClick={() => handleRemoveFromMarket('1099')} className="w-full px-2 py-1.5 bg-red-50 text-red-600 rounded border border-red-100 text-[10px] font-semibold hover:bg-red-100 flex items-center justify-center gap-1 transition-colors">
                          <Trash2 size={10} /> Remove
                        </button>
                      )}
                    </div>
                    {/* WC */}
                    <div className="flex flex-col gap-1">
                      <button onClick={() => handlePostToMarket('wc')} className={`w-full px-2 py-2 rounded-lg text-[10px] font-bold border transition-colors ${plaintiff.is_wc_market ? 'bg-lime-600 text-white border-lime-600 shadow-sm' : 'bg-white text-lime-600 border-lime-200 hover:bg-lime-50'}`}>
                        {plaintiff.is_wc_market ? 'Posted to WC' : 'Post to WC'}
                      </button>
                      {plaintiff.is_wc_market && (
                        <button onClick={() => handleRemoveFromMarket('wc')} className="w-full px-2 py-1.5 bg-red-50 text-red-600 rounded border border-red-100 text-[10px] font-semibold hover:bg-red-100 flex items-center justify-center gap-1 transition-colors">
                          <Trash2 size={10} /> Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Action Modals */}
      <ActionModals
        isOpen={!!modalType}
        onClose={() => setModalType(null)}
        type={modalType}
        plaintiffId={plaintiff.id}
        currentUserRole={role}
      />

      <div className="space-y-8">

        {/* Personal Data */}
        {(['admin', 'superadmin'].includes(role) ||
          (['lawyer', 'recruiter'].includes(role) && isAssigned) // Assigned lawyers/recruiters see personal data
        ) && (
            <section id="personal" className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm scroll-mt-24">
              <h2 className="text-xl font-black text-slate-800 mb-8 uppercase tracking-wide text-center">Personal Data</h2>
              <div className="max-w-4xl mx-auto w-full">
                <PersonalDataForm plaintiff={plaintiff} role={role} />
              </div>
            </section>
          )}

        {/* Status Data - Admin only now */}
        {['admin', 'superadmin'].includes(role) && (
          <section id="status" className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm scroll-mt-24">
            <h2 className="text-xl font-black text-slate-800 mb-8 uppercase tracking-wide text-center">Status & History</h2>
            <div className="max-w-4xl mx-auto w-full">
              <StatusDataForm plaintiff={plaintiff} role={role} />
            </div>
          </section>
        )}

        {/* Case Data */}
        <section id="case" className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm scroll-mt-24">
          <h2 className="text-xl font-black text-slate-800 mb-8 uppercase tracking-wide text-center">Case Data</h2>
          <div className="max-w-4xl mx-auto w-full">
            <CaseDataForm plaintiff={plaintiff} role={role} />
          </div>
        </section>

        {/* Work Data - Hidden for Lawyers */}
        {role !== 'lawyer' && (
          <section id="work" className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm scroll-mt-24">
            <h2 className="text-xl font-black text-slate-800 mb-8 uppercase tracking-wide text-center">Work Data</h2>
            <div className="max-w-4xl mx-auto w-full">
              <WorkDataForm plaintiff={plaintiff} role={role} />
            </div>
          </section>
        )}

        {/* Sell Data - Moved Here (After Work Data) */}
        {['admin', 'superadmin'].includes(role) && (
          <section id="sell" className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm scroll-mt-24">
            <h2 className="text-xl font-black text-slate-800 mb-8 uppercase tracking-wide text-center">Sell Data</h2>
            <div className="max-w-4xl mx-auto w-full">
              <SellDataForm plaintiff={plaintiff} role={role} />
            </div>
          </section>
        )}

        {/* Marketplace Data - Admin only */}
        {['admin', 'superadmin'].includes(role) && (
          <section id="market" className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm scroll-mt-24">
            <h2 className="text-xl font-black text-slate-800 mb-8 uppercase tracking-wide text-center">Marketplace Info</h2>
            <div className="max-w-4xl mx-auto w-full">
              <MarketplaceDataForm plaintiff={plaintiff} role={role} />
            </div>
          </section>
        )}



      </div>
    </div>
  );
}