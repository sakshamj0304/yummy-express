import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Check, X, Clock } from 'lucide-react';
import { useOutletContext, Navigate } from 'react-router-dom';

interface RequestData {
  id: string;
  action_type: 'ADD_MENU' | 'EDIT_MENU' | 'DELETE_MENU';
  target_data: any;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  created_at: string;
  staff: { full_name: string; email: string };
}

export default function PermissionRequests() {
  const { role } = useOutletContext<{ role: string }>();
  const [requests, setRequests] = useState<RequestData[]>([]);
  const [loading, setLoading] = useState(true);

  if (role !== 'admin') {
    return <Navigate to="/admin/orders" replace />;
  }

  useEffect(() => {
    fetchRequests();
  }, []);

  async function fetchRequests() {
    const { data } = await supabase
      .from('permission_requests')
      .select(`
        *,
        staff:profiles(full_name)
      `)
      .order('created_at', { ascending: false });

    if (data) setRequests(data as any);
    setLoading(false);
  }

  async function handleApprove(req: RequestData) {
    // Determine the actual DB action based on action_type
    try {
      if (req.action_type === 'EDIT_MENU') {
        const { id, ...updateData } = req.target_data;
        await supabase.from('menus').update(updateData).eq('id', id);
      } else if (req.action_type === 'ADD_MENU') {
        await supabase.from('menus').insert([req.target_data]);
      } else if (req.action_type === 'DELETE_MENU') {
        await supabase.from('menus').delete().eq('id', req.target_data.id);
      }

      // Mark request as approved
      await supabase.from('permission_requests').update({ 
        status: 'APPROVED', 
        resolved_at: new Date().toISOString() 
      }).eq('id', req.id);

      fetchRequests();
    } catch (e) {
      console.error(e);
      alert('Error approving request');
    }
  }

  async function handleReject(id: string) {
    await supabase.from('permission_requests').update({ 
      status: 'REJECTED',
      resolved_at: new Date().toISOString()
    }).eq('id', id);
    fetchRequests();
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      <header className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-poppins font-bold text-brand-black">Pending Approvals</h1>
      </header>

      {loading ? (
        <p>Loading...</p>
      ) : requests.length === 0 ? (
        <div className="bg-brand-white rounded-card p-12 text-center shadow-soft">
          <Check size={48} className="mx-auto text-green-500 mb-4" />
          <h3 className="text-xl font-bold font-poppins text-gray-700">All Caught Up!</h3>
          <p className="text-gray-500 mt-2">No pending requests from staff members.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {requests.map(req => (
            <div key={req.id} className="bg-brand-white rounded-card p-6 shadow-sm border border-gray-100 flex justify-between items-center">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                    req.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                    req.status === 'APPROVED' ? 'bg-green-100 text-green-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {req.status}
                  </span>
                  <span className="text-sm text-gray-500"><Clock size={14} className="inline mr-1"/>{new Date(req.created_at).toLocaleString()}</span>
                </div>
                <h3 className="font-poppins font-semibold text-lg text-brand-black">
                  {req.action_type.replace('_', ' ')}
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  Requested by: <span className="font-medium text-brand-black">{req.staff?.full_name || 'Staff Member'}</span>
                </p>
                <div className="mt-3 bg-gray-50 p-3 rounded-md text-sm font-mono text-gray-700">
                  {JSON.stringify(req.target_data, null, 2)}
                </div>
              </div>

              {req.status === 'PENDING' && (
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleReject(req.id)}
                    className="p-3 text-red-500 bg-red-50 hover:bg-red-100 rounded-md transition-colors"
                    title="Reject"
                  >
                    <X size={20} />
                  </button>
                  <button 
                    onClick={() => handleApprove(req)}
                    className="p-3 text-white bg-green-500 hover:bg-green-600 rounded-md transition-colors"
                    title="Approve"
                  >
                    <Check size={20} />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
