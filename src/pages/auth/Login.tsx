import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, KeyRound } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export default function Login() {
  const [keyword, setKeyword] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Here is the Secret Keyword and Password!
    // You can change these to anything you want.
    const SECRET_KEYWORD = 'yummyadmin';
    const SECRET_PASSWORD = 'admin';

    if (keyword.trim().toLowerCase() === SECRET_KEYWORD && password.trim().toLowerCase() === SECRET_PASSWORD) {
      // 1. Log into the hidden master account behind the scenes
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: 'master@yummy.com',
        password: 'MasterPassword123!'
      });

      if (signInError) {
        setError('System error: ' + signInError.message);
        return;
      }

      // 2. Store flag and redirect
      localStorage.setItem('secret_admin', 'true');
      localStorage.removeItem('staff_role');
      localStorage.removeItem('staff_name');
      navigate('/admin');
    } else {
      setError('Incorrect Keyword or Password!');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-cream font-inter px-4 relative">
      <div className="bg-brand-white p-8 rounded-card shadow-2xl w-full max-w-md border border-gray-100">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-poppins font-bold text-brand-black mb-2">
            Admin <span className="text-brand-gold">Access</span>
          </h1>
          <p className="text-gray-500 text-sm">Enter the secret credentials to enter</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm text-center font-medium border border-red-100">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Secret Keyword</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <KeyRound size={18} className="text-gray-400" />
              </div>
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-gold"
                placeholder="e.g. admin"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Secret Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock size={18} className="text-gray-400" />
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-gold"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-brand-black hover:bg-gray-900 text-brand-gold font-poppins font-bold py-3 px-4 rounded-btn transition-colors"
          >
            Enter Dashboard
          </button>
        </form>
      </div>
    </div>
  );
}
