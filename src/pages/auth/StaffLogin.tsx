import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { UtensilsCrossed, KeyRound } from 'lucide-react';

export default function StaffLogin() {
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 4) {
      setError('PIN must be 4 digits');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      // Clear any existing Supabase session (e.g. if logged in as Customer or Admin)
      await supabase.auth.signOut();

      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .eq('pin', pin)
        .single();
        
      if (error || !data) {
        throw new Error('Invalid PIN');
      }

      // Store in localStorage for the custom routing check
      localStorage.setItem('staff_role', data.role);
      localStorage.setItem('staff_name', data.name);
      localStorage.removeItem('secret_admin');
      
      // Navigate based on role (note: they all use the /admin routes but see the Staff UI)
      if (data.role === 'kitchen') {
        navigate('/admin/orders');
      } else if (data.role === 'cashier') {
        navigate('/admin/pos');
      } else if (data.role === 'waiter') {
        navigate('/admin/pos');
      } else if (data.role === 'admin') {
        // Fallback for admin using PIN
        navigate('/admin');
      }
      
    } catch (err: any) {
      setError(err.message || 'Invalid PIN');
    } finally {
      setLoading(false);
    }
  };

  const handleNumberClick = (num: string) => {
    if (pin.length < 4) {
      setPin(prev => prev + num);
      setError('');
    }
  };

  const handleClear = () => {
    setPin('');
    setError('');
  };

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1));
    setError('');
  };

  return (
    <div className="min-h-screen bg-brand-cream flex items-center justify-center p-4 font-inter">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] p-8 border border-gray-100">
        
        <div className="flex flex-col items-center mb-8">
          <div className="bg-brand-black p-4 rounded-full mb-4 shadow-md">
            <UtensilsCrossed className="text-brand-gold w-8 h-8" />
          </div>
          <h1 className="text-2xl font-poppins font-bold text-brand-black text-center">
            Staff Portal
          </h1>
          <p className="text-gray-500 text-sm mt-1 text-center">Enter your 4-digit PIN to access</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm text-center font-medium mb-6 animate-pulse">
            {error}
          </div>
        )}

        <div className="mb-8 flex justify-center gap-4">
          {[0, 1, 2, 3].map(i => (
            <div 
              key={i} 
              className={`w-12 h-12 rounded-xl flex items-center justify-center border-2 text-2xl font-bold transition-all ${
                pin[i] ? 'border-brand-black bg-brand-black text-brand-gold' : 'border-gray-200 bg-gray-50 text-transparent'
              }`}
            >
              {pin[i] ? '*' : ''}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-4 mb-8">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
            <button
              key={num}
              onClick={() => handleNumberClick(num)}
              className="h-16 rounded-2xl bg-gray-50 hover:bg-gray-100 border border-gray-200 text-2xl font-poppins font-semibold text-brand-black transition-colors active:scale-95 flex items-center justify-center"
            >
              {num}
            </button>
          ))}
          <button
            onClick={handleClear}
            className="h-16 rounded-2xl bg-red-50 hover:bg-red-100 text-red-500 font-poppins font-semibold transition-colors active:scale-95 flex items-center justify-center text-sm uppercase"
          >
            Clear
          </button>
          <button
            onClick={() => handleNumberClick('0')}
            className="h-16 rounded-2xl bg-gray-50 hover:bg-gray-100 border border-gray-200 text-2xl font-poppins font-semibold text-brand-black transition-colors active:scale-95 flex items-center justify-center"
          >
            0
          </button>
          <button
            onClick={handleDelete}
            className="h-16 rounded-2xl bg-gray-200 hover:bg-gray-300 text-gray-700 font-poppins font-semibold transition-colors active:scale-95 flex items-center justify-center text-sm uppercase"
          >
            Del
          </button>
        </div>

        <button
          onClick={handleLogin}
          disabled={loading || pin.length !== 4}
          className="w-full bg-brand-gold hover:bg-brand-orange text-brand-black font-poppins font-bold py-4 rounded-xl shadow-md transition-all active:scale-95 flex justify-center items-center gap-2 disabled:opacity-50 disabled:active:scale-100"
        >
          {loading ? 'Verifying...' : (
            <>
              <KeyRound size={20} />
              Login to System
            </>
          )}
        </button>
        
        <div className="mt-6 text-center">
          <a href="/login" className="text-sm text-gray-400 hover:text-brand-black transition-colors">
            Admin Login (Owner)
          </a>
        </div>
      </div>
    </div>
  );
}
