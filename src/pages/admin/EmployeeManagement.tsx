import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Users, Trash2, Plus } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';

interface Employee {
  id: string;
  name: string;
  pin: string;
  role: 'waiter' | 'kitchen' | 'cashier' | 'admin';
  created_at: string;
}

export default function EmployeeManagement() {
  const { role: currentUserRole } = useOutletContext<{ role: string }>();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [role, setRole] = useState<'waiter' | 'kitchen' | 'cashier' | 'admin'>('waiter');

  useEffect(() => {
    fetchEmployees();
  }, []);

  async function fetchEmployees() {
    setLoading(true);
    const { data, error } = await supabase.from('employees').select('*').order('created_at', { ascending: false });
    if (!error && data) {
      setEmployees(data as Employee[]);
    }
    setLoading(false);
  }

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 4) return alert('PIN must be exactly 4 digits');
    
    setLoading(true);
    const { error } = await supabase.from('employees').insert([{ name, pin, role }]);
    if (error) {
      alert('Error adding employee: ' + error.message);
    } else {
      setName('');
      setPin('');
      setRole('waiter');
      fetchEmployees();
    }
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this employee?')) return;
    const { error } = await supabase.from('employees').delete().eq('id', id);
    if (error) alert('Error: ' + error.message);
    else fetchEmployees();
  };

  if (currentUserRole !== 'admin') {
    return (
      <div className="p-8 text-center text-red-500 font-bold">
        Access Denied: Only Administrators can manage employees.
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-8 pb-10">
      
      {/* Left Column: List */}
      <div className="flex-1">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-poppins font-bold text-brand-black flex items-center gap-2">
              <Users className="text-brand-gold" />
              Staff & PIN Management
            </h1>
            <p className="text-gray-500 mt-1">Manage staff roles and their 4-digit login PINs</p>
          </div>
        </div>

        <div className="bg-white rounded-card shadow-sm border border-gray-100 overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-500">Loading employees...</div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-sm font-semibold text-gray-600">
                  <th className="p-4">Name</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">PIN</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={emp.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="p-4 font-medium text-brand-black">{emp.name}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase ${
                        emp.role === 'admin' ? 'bg-red-100 text-red-700' :
                        emp.role === 'kitchen' ? 'bg-orange-100 text-orange-700' :
                        emp.role === 'cashier' ? 'bg-blue-100 text-blue-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {emp.role}
                      </span>
                    </td>
                    <td className="p-4 font-mono font-bold tracking-widest text-brand-orange">{emp.pin}</td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => handleDelete(emp.id)}
                        className="text-red-400 hover:text-red-600 p-2"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
                {employees.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-gray-500">No employees found. Add one on the right.</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Right Column: Add Form */}
      <div className="w-full md:w-80">
        <form onSubmit={handleAddEmployee} className="bg-white p-6 rounded-card shadow-sm border border-gray-100 sticky top-24">
          <h2 className="text-xl font-poppins font-bold text-brand-black mb-6 flex items-center gap-2">
            <Plus size={20} className="text-brand-gold" />
            Add Employee
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Employee Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Rahul"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-gold"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Select Role</label>
              <select
                value={role}
                onChange={e => setRole(e.target.value as any)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-gold"
              >
                <option value="waiter">Waiter (Order taking only)</option>
                <option value="kitchen">Kitchen Staff (View orders only)</option>
                <option value="cashier">Cashier (POS & Billing)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">4-Digit PIN</label>
              <input
                type="password"
                required
                maxLength={4}
                pattern="\d{4}"
                value={pin}
                onChange={e => setPin(e.target.value.replace(/\D/g, ''))}
                placeholder="****"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-gold font-mono tracking-widest text-lg"
              />
              <p className="text-xs text-gray-400 mt-1">This PIN will be used for login.</p>
            </div>
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-6 bg-brand-black hover:bg-gray-900 text-brand-gold font-poppins font-bold py-3 px-4 rounded-btn transition-colors disabled:opacity-50"
          >
            {loading ? 'Adding...' : 'Create Employee'}
          </button>
        </form>
      </div>

    </div>
  );
}
