import { Outlet, Link, useLocation, useOutletContext, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { LogOut, Menu as MenuIcon, X } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminLayout() {
  const location = useLocation();
  const path = location.pathname;
  const { role } = useOutletContext<{ role: string }>();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    localStorage.removeItem('staff_role');
    localStorage.removeItem('staff_name');
    localStorage.removeItem('secret_admin');
    await supabase.auth.signOut();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-brand-cream font-inter">
      {/* Sidebar */}
      <aside className="w-64 bg-brand-black text-brand-white flex flex-col min-h-screen shadow-soft hidden md:flex sticky top-0 h-screen overflow-y-auto">
        <div className="p-6 border-b border-gray-800">
          <h2 className="text-2xl font-poppins font-bold text-brand-gold">
            {role === 'admin' ? 'Admin Panel' : 'Staff Panel'}
          </h2>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {role === 'admin' && (
            <Link 
              to="/admin" 
              className={`block px-4 py-3 rounded-btn font-poppins font-medium transition-colors ${path === '/admin' ? 'bg-brand-gold text-brand-black' : 'hover:bg-gray-800 hover:text-brand-orange'}`}
            >
              Dashboard
            </Link>
          )}
          <Link 
            to="/admin/orders" 
            className={`block px-4 py-3 rounded-btn font-poppins font-medium transition-colors ${path === '/admin/orders' ? 'bg-brand-gold text-brand-black' : 'hover:bg-gray-800 hover:text-brand-orange'}`}
          >
            Live Orders
          </Link>
          <Link 
            to="/admin/pos" 
            className={`block px-4 py-3 rounded-btn font-poppins font-bold transition-colors ${path === '/admin/pos' ? 'bg-brand-orange text-brand-white' : 'bg-gray-800 text-brand-gold hover:bg-gray-700'}`}
          >
            🛒 POS (Billing)
          </Link>
          <Link 
            to="/admin/kitchen" 
            className={`block px-4 py-3 rounded-btn font-poppins font-bold transition-colors ${path === '/admin/kitchen' ? 'bg-red-500 text-brand-white' : 'hover:bg-gray-800 hover:text-brand-orange'}`}
          >
            👨‍🍳 Kitchen Display
          </Link>
          <Link 
            to="/admin/menu" 
            className={`block px-4 py-3 rounded-btn font-poppins font-medium transition-colors ${path === '/admin/menu' ? 'bg-brand-gold text-brand-black' : 'hover:bg-gray-800 hover:text-brand-orange'}`}
          >
            Menu
          </Link>
          <Link 
            to="/admin/inventory" 
            className={`block px-4 py-3 rounded-btn font-poppins font-medium transition-colors ${path === '/admin/inventory' ? 'bg-brand-gold text-brand-black' : 'hover:bg-gray-800 hover:text-brand-orange'}`}
          >
            Inventory
          </Link>
          <Link 
            to="/admin/qr" 
            className={`block px-4 py-3 rounded-btn font-poppins font-medium transition-colors ${path === '/admin/qr' ? 'bg-brand-gold text-brand-black' : 'hover:bg-gray-800 hover:text-brand-orange'}`}
          >
            Table QRs
          </Link>
          {role === 'admin' && (
            <>
              <Link 
                to="/admin/reports" 
                className={`block px-4 py-3 rounded-btn font-poppins font-medium transition-colors ${path === '/admin/reports' ? 'bg-brand-gold text-brand-black' : 'hover:bg-gray-800 hover:text-brand-orange'}`}
              >
                Sales Reports
              </Link>
              <Link 
                to="/admin/reviews" 
                className={`block px-4 py-3 rounded-btn font-poppins font-medium transition-colors ${path === '/admin/reviews' ? 'bg-brand-gold text-brand-black' : 'hover:bg-gray-800 hover:text-brand-orange'}`}
              >
                Reviews
              </Link>
              <Link 
                to="/admin/staff" 
                className={`block px-4 py-3 rounded-btn font-poppins font-medium transition-colors ${path === '/admin/staff' ? 'bg-brand-gold text-brand-black' : 'hover:bg-gray-800 hover:text-brand-orange'}`}
              >
                Staff Management
              </Link>
              <Link 
                to="/admin/requests" 
                className={`block px-4 py-3 rounded-btn font-poppins font-medium transition-colors ${path === '/admin/requests' ? 'bg-brand-gold text-brand-black' : 'hover:bg-gray-800 hover:text-brand-orange'}`}
              >
                Approvals
              </Link>
              <Link 
                to="/admin/settings" 
                className={`block px-4 py-3 rounded-btn font-poppins font-medium transition-colors ${path === '/admin/settings' ? 'bg-brand-gold text-brand-black' : 'hover:bg-gray-800 hover:text-brand-orange'}`}
              >
                Settings
              </Link>
            </>
          )}
        </nav>
        <div className="p-4 border-t border-gray-800 space-y-2">
          <button onClick={handleLogout} className="flex items-center gap-2 text-sm text-gray-400 hover:text-red-400 transition-colors py-2 w-full">
            <LogOut size={16} /> Logout
          </button>
          <Link to="/" className="text-sm text-gray-400 hover:text-brand-white transition-colors block py-2">
            ← Back to Customer App
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden bg-brand-black text-brand-white p-4 flex justify-between items-center shadow-md z-30 sticky top-0">
          <h2 className="text-lg font-poppins font-bold text-brand-gold">
            {role === 'admin' ? 'Admin Panel' : 'Staff Panel'}
          </h2>
          <button 
            onClick={() => setIsMobileMenuOpen(true)}
            className="text-brand-gold p-2 hover:bg-gray-800 rounded-full transition-colors"
          >
            <MenuIcon size={24} />
          </button>
        </header>

        {/* Mobile Slide-out Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMobileMenuOpen(false)}
                className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm md:hidden"
              />
              <motion.div 
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="fixed top-0 right-0 h-full w-64 bg-brand-black text-brand-white shadow-2xl z-50 flex flex-col md:hidden"
              >
                <div className="flex justify-between items-center p-6 border-b border-gray-800">
                  <h3 className="font-poppins font-bold text-brand-gold">Menu</h3>
                  <button onClick={() => setIsMobileMenuOpen(false)} className="text-gray-400 hover:text-white">
                    <X size={24} />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                  {role === 'admin' && (
                    <Link onClick={() => setIsMobileMenuOpen(false)} to="/admin" className={`block px-4 py-3 rounded-btn font-poppins font-medium transition-colors ${path === '/admin' ? 'bg-brand-gold text-brand-black' : 'hover:bg-gray-800 hover:text-brand-orange'}`}>Dashboard</Link>
                  )}
                  <Link onClick={() => setIsMobileMenuOpen(false)} to="/admin/orders" className={`block px-4 py-3 rounded-btn font-poppins font-medium transition-colors ${path === '/admin/orders' ? 'bg-brand-gold text-brand-black' : 'hover:bg-gray-800 hover:text-brand-orange'}`}>Live Orders</Link>
                  <Link onClick={() => setIsMobileMenuOpen(false)} to="/admin/pos" className={`block px-4 py-3 rounded-btn font-poppins font-bold transition-colors ${path === '/admin/pos' ? 'bg-brand-orange text-brand-white' : 'bg-gray-800 text-brand-gold hover:bg-gray-700'}`}>🛒 POS (Billing)</Link>
                  <Link onClick={() => setIsMobileMenuOpen(false)} to="/admin/kitchen" className={`block px-4 py-3 rounded-btn font-poppins font-bold transition-colors ${path === '/admin/kitchen' ? 'bg-red-500 text-brand-white' : 'hover:bg-gray-800 hover:text-brand-orange'}`}>👨‍🍳 Kitchen Display</Link>
                  <Link onClick={() => setIsMobileMenuOpen(false)} to="/admin/menu" className={`block px-4 py-3 rounded-btn font-poppins font-medium transition-colors ${path === '/admin/menu' ? 'bg-brand-gold text-brand-black' : 'hover:bg-gray-800 hover:text-brand-orange'}`}>Menu</Link>
                  <Link onClick={() => setIsMobileMenuOpen(false)} to="/admin/inventory" className={`block px-4 py-3 rounded-btn font-poppins font-medium transition-colors ${path === '/admin/inventory' ? 'bg-brand-gold text-brand-black' : 'hover:bg-gray-800 hover:text-brand-orange'}`}>Inventory</Link>
                  <Link onClick={() => setIsMobileMenuOpen(false)} to="/admin/qr" className={`block px-4 py-3 rounded-btn font-poppins font-medium transition-colors ${path === '/admin/qr' ? 'bg-brand-gold text-brand-black' : 'hover:bg-gray-800 hover:text-brand-orange'}`}>Table QRs</Link>
                  {role === 'admin' && (
                    <>
                      <Link onClick={() => setIsMobileMenuOpen(false)} to="/admin/reports" className={`block px-4 py-3 rounded-btn font-poppins font-medium transition-colors ${path === '/admin/reports' ? 'bg-brand-gold text-brand-black' : 'hover:bg-gray-800 hover:text-brand-orange'}`}>Sales Reports</Link>
                      <Link onClick={() => setIsMobileMenuOpen(false)} to="/admin/reviews" className={`block px-4 py-3 rounded-btn font-poppins font-medium transition-colors ${path === '/admin/reviews' ? 'bg-brand-gold text-brand-black' : 'hover:bg-gray-800 hover:text-brand-orange'}`}>Reviews</Link>
                      <Link onClick={() => setIsMobileMenuOpen(false)} to="/admin/staff" className={`block px-4 py-3 rounded-btn font-poppins font-medium transition-colors ${path === '/admin/staff' ? 'bg-brand-gold text-brand-black' : 'hover:bg-gray-800 hover:text-brand-orange'}`}>Staff Management</Link>
                      <Link onClick={() => setIsMobileMenuOpen(false)} to="/admin/requests" className={`block px-4 py-3 rounded-btn font-poppins font-medium transition-colors ${path === '/admin/requests' ? 'bg-brand-gold text-brand-black' : 'hover:bg-gray-800 hover:text-brand-orange'}`}>Approvals</Link>
                      <Link onClick={() => setIsMobileMenuOpen(false)} to="/admin/settings" className={`block px-4 py-3 rounded-btn font-poppins font-medium transition-colors ${path === '/admin/settings' ? 'bg-brand-gold text-brand-black' : 'hover:bg-gray-800 hover:text-brand-orange'}`}>Settings</Link>
                    </>
                  )}
                </div>
                <div className="p-4 border-t border-gray-800 space-y-2">
                  <button onClick={handleLogout} className="flex items-center justify-center gap-2 text-sm bg-gray-800 text-red-400 hover:bg-gray-700 transition-colors py-3 rounded-btn w-full font-bold">
                    <LogOut size={18} /> Logout
                  </button>
                  <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="text-sm text-center text-gray-400 hover:text-brand-white transition-colors block py-3 w-full">
                    ← Back to Customer App
                  </Link>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
        
        <div className="flex-1 p-4 md:p-8 overflow-y-auto">
          <Outlet context={{ role }} />
        </div>
      </main>
    </div>
  )
}
