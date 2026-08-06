import { useEffect, useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function ProtectedRoute() {
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    checkUser();
  }, []);

  async function checkUser() {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (session) {
      setIsAuthenticated(true);
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .single();
        
      setRole(profile?.role || null);
    } else {
      const isSecretAdmin = localStorage.getItem('secret_admin') === 'true';
      if (isSecretAdmin) {
        // Force background login for the master admin to ensure RLS works
        await supabase.auth.signInWithPassword({
          email: 'master@yummy.com',
          password: 'MasterPassword123!'
        });
        setIsAuthenticated(true);
        setRole('admin');
      } else {
        // Check for PIN-based staff login
        const staffRole = localStorage.getItem('staff_role');
        if (staffRole) {
          setIsAuthenticated(true);
          setRole(staffRole);
        } else {
          setIsAuthenticated(false);
        }
      }
    }
    
    setLoading(false);
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-brand-cream">Loading...</div>;
  }

  // Check if they are a secret admin
  const isSecretAdmin = localStorage.getItem('secret_admin') === 'true';

  // Only allow staff/admin roles OR secret admin
  const allowedRoles = ['admin', 'staff', 'waiter', 'kitchen', 'cashier'];
  const hasValidRole = isAuthenticated && allowedRoles.includes(role || '');

  if (!hasValidRole && !isSecretAdmin) {
    return <Navigate to="/login" replace />;
  }

  // If they logged in using the secret keyword, force their role to 'admin'
  // otherwise, they might get stuck in a Staff role from a previous PIN login test.
  const finalRole = isSecretAdmin ? 'admin' : (role || 'admin');

  return <Outlet context={{ role: finalRole }} />;
}
