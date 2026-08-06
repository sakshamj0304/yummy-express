import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { UserCog, Search } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';

interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: 'admin' | 'staff' | 'customer';
  created_at: string;
}

export default function StaffManagement() {
  const { role } = useOutletContext<{ role: string }>();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfiles();
  }, []);

  async function fetchProfiles() {
    setLoading(true);
    // Note: We need email, but auth.users is restricted. 
    // We will just show ID and Name for now, or if you had a trigger, it would copy email.
    // Assuming profiles just has full_name and role.
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (data) {
      setProfiles(data as Profile[]);
    }
    setLoading(false);
  }

  const handleRoleChange = async (profileId: string, newRole: 'admin' | 'staff' | 'customer') => {
    const { error } = await supabase
      .from('profiles')
      .update({ role: newRole })
      .eq('id', profileId);

    if (error) {
      alert('Error updating role: ' + error.message);
    } else {
      alert('Role updated successfully!');
      fetchProfiles();
    }
  };

  if (role !== 'admin') {
    return (
      <div className="p-8 text-center text-red-500 font-bold">
        Access Denied: Only Administrators can manage staff.
      </div>
    );
  }

  const filteredProfiles = profiles.filter(p => 
    p.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.role.includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-poppins font-bold text-brand-black flex items-center gap-2">
            <UserCog className="text-brand-gold" />
            Staff Management
          </h1>
          <p className="text-gray-500 mt-1">Manage employee roles and permissions</p>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-gold"
          />
        </div>
      </div>

      <div className="bg-white rounded-card shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading users...</div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-sm font-semibold text-gray-600">
                <th className="p-4">Name</th>
                <th className="p-4">Joined On</th>
                <th className="p-4">Current Role</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProfiles.map((profile) => (
                <tr key={profile.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="p-4 font-medium text-brand-black">{profile.full_name || 'No Name'}</td>
                  <td className="p-4 text-gray-500 text-sm">
                    {new Date(profile.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                      profile.role === 'admin' ? 'bg-red-100 text-red-700' :
                      profile.role === 'staff' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {profile.role.toUpperCase()}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <select
                      value={profile.role}
                      onChange={(e) => handleRoleChange(profile.id, e.target.value as any)}
                      className="text-sm border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-brand-gold bg-white cursor-pointer"
                    >
                      <option value="customer">Customer (No Access)</option>
                      <option value="staff">Staff (Limited Access)</option>
                      <option value="admin">Admin (Full Access)</option>
                    </select>
                  </td>
                </tr>
              ))}
              {filteredProfiles.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-gray-500">No users found.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
