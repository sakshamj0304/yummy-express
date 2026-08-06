import { useState, useEffect, useRef } from 'react';
import { ShoppingCart, User, Leaf, ChefHat, Search, Flame, Star, ClipboardList } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useCartStore } from '../../store/cartStore';
import MenuCard from '../../components/customer/MenuCard';
import CartDrawer from '../../components/customer/CartDrawer';
import type { MenuItem } from '../../store/cartStore';
import { groupMenuItems } from '../../utils/groupMenus';
import { motion, AnimatePresence } from 'framer-motion';

interface Category {
  id: string;
  name: string;
  display_order: number;
}

export default function CustomerHome() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState<any>(null);
  const [activeFilter, setActiveFilter] = useState<string>('All');
  

  
  const { items: cartItems, setTableNumber } = useCartStore();
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = useCartStore.getState().getTotal();

  // Refs for scrolling to categories
  const categoryRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    fetchData();
    checkAuth();
    // Check URL for table number
    const params = new URLSearchParams(window.location.search);
    const table = params.get('table');
    if (table) {
      setTableNumber(table);
    }
  }, []);

  async function checkAuth() {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      if (session?.user) {
        setUser(session.user);
      }
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
    setIsProfileMenuOpen(false);
  }

  async function fetchData() {
    const [catsRes, menusRes] = await Promise.all([
      supabase.from('categories').select('*').eq('is_active', true).order('display_order'),
      supabase.from('menus').select(`
        *,
        menu_addons (*)
      `).eq('is_available', true)
    ]);

    if (catsRes.data) setCategories(catsRes.data);
    if (menusRes.data) setMenus(menusRes.data);
  }

  const scrollToCategory = (categoryId: string) => {

    const element = categoryRefs.current[categoryId];
    if (element) {
      // Offset for the sticky header
      const y = element.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };



  // Group menus by category and apply search/filters
  const groupedMenus = categories.map(cat => {
    let catItems = menus.filter(m => m.category_id === cat.id);
    if (searchQuery) {
      catItems = catItems.filter(m => m.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    
    // Apply quick filters
    if (activeFilter === 'Spicy') {
      catItems = catItems.filter(m => m.tags?.includes('Spicy 🌶️'));
    } else if (activeFilter === 'Bestseller') {
      catItems = catItems.filter(m => m.tags?.includes('Must Try ✨') || m.tags?.includes('Chef Special 👨‍🍳'));
    }
    
    // Group variants
    const groupedItems = groupMenuItems(catItems);

    return {
      ...cat,
      items: groupedItems
    };
  }).filter(cat => cat.items.length > 0); // Only show categories that have items

  return (
    <div className="min-h-screen bg-brand-bg pb-24 font-inter selection:bg-brand-gold/30">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-brand-green shadow-md">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center">
              <ChefHat className="w-6 h-6 text-brand-gold" />
            </div>
            <div>
              <h1 className="text-xl font-poppins font-bold text-white tracking-tight flex items-center gap-2">
                Yummy Express <span className="text-brand-gold text-sm font-black tracking-widest bg-brand-gold/10 px-2 py-0.5 rounded border border-brand-gold/20">CAFE</span>
              </h1>
              <p className="text-[10px] font-bold text-green-400 uppercase tracking-wider flex items-center gap-1 mt-0.5">
                <Leaf className="w-3 h-3" /> 100% Pure Veg
              </p>
            </div>
          </div>
        
        <div className="flex items-center gap-1 sm:gap-4 shrink-0">
          {useCartStore.getState().tableNumber && (
            <button 
              onClick={async () => {
                const tn = useCartStore.getState().tableNumber;
                if (!tn) return;
                await supabase.from('service_requests').insert([{ table_number: tn }]);
                alert('Waiter has been called to Table ' + tn);
              }}
              className="text-white/90 hover:text-white p-2 transition-colors flex items-center justify-center"
              title="Call Waiter"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8a6 6 0 1 0-12 0c0 4.499-1.411 5.956-2.738 7.326"/></svg>
            </button>
          )}
          <a 
            href="/my-orders"
            className="p-2 text-white/90 hover:text-white transition-colors flex items-center justify-center hidden sm:flex"
            title="My Orders"
          >
            <ClipboardList className="w-6 h-6" />
          </a>
          
          <div className="relative hidden md:block">
            {user ? (
              <button 
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className="p-2 text-white/90 hover:text-white transition-colors flex items-center gap-2"
                title="Profile"
              >
                <User className="w-6 h-6" />
              </button>
            ) : (
              <a 
                href="/customer-login"
                className="p-2 text-white/90 hover:text-white transition-colors flex items-center gap-2"
                title="Login"
              >
                <User className="w-6 h-6" />
              </a>
            )}

            {/* Profile Dropdown Menu */}
            <AnimatePresence>
              {isProfileMenuOpen && user && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsProfileMenuOpen(false)} />
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 top-full mt-2 w-48 bg-white shadow-[0_10px_25px_rgba(0,0,0,0.15)] z-50 rounded-xl overflow-hidden"
                  >
                    <div className="py-2 flex flex-col relative bg-white z-10">
                      <a href="/my-orders" className="px-5 py-3 text-sm font-semibold text-gray-700 hover:text-brand-orange hover:bg-gray-50 transition-colors">Orders</a>
                      <button onClick={handleLogout} className="px-5 py-3 text-sm font-semibold text-gray-700 hover:text-brand-orange hover:bg-gray-50 transition-colors text-left border-t">Logout</button>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
        </div>
      </header>

      {/* Sticky Categories & Search Bar */}
      <div className="sticky top-[64px] z-30 bg-brand-bg/95 backdrop-blur-md pb-3 pt-3 shadow-sm border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4">
          
          {/* Categories Pill Bar */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 custom-scrollbar">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => scrollToCategory(cat.id)}
                className="whitespace-nowrap px-4 py-2 rounded-full bg-white hover:bg-gray-50 text-brand-muted hover:text-brand-green text-sm font-medium transition-colors border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-green/20"
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="relative mt-4">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search for paneer, dal, shakes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-gray-200 text-brand-text rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green/30 transition-all placeholder:text-gray-400"
            />
          </div>

          {/* Quick Filters */}
          <div className="flex gap-3 overflow-x-auto no-scrollbar mt-3">
            {['All', 'Spicy', 'Bestseller'].map(filter => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-semibold transition-all ${
                  activeFilter === filter 
                    ? 'bg-brand-green text-white shadow-md' 
                    : 'bg-white text-brand-muted border border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  {filter === 'Spicy' && <Flame className="w-3.5 h-3.5" />}
                  {filter === 'Bestseller' && <Star className="w-3.5 h-3.5" />}
                  {filter}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Menu List */}
      <main className="flex-grow p-4 md:p-8 max-w-5xl mx-auto w-full space-y-12">
        {categories.length === 0 ? (
          <div className="flex justify-center items-center h-64 text-gray-500">
            <p>Loading menu...</p>
          </div>
        ) : groupedMenus.length === 0 ? (
          <div className="text-center py-12 text-gray-500">No items found matching your search.</div>
        ) : (
          groupedMenus.map(category => (
            <div 
              key={category.id} 
              ref={el => { categoryRefs.current[category.id] = el; }}
              className="scroll-mt-48"
            >
              <h2 className="text-2xl font-poppins font-bold text-brand-text mb-4 flex items-center gap-2">
                {category.name}
                <span className="text-xs font-semibold bg-brand-green/10 text-brand-green px-2 py-0.5 rounded-full border border-brand-green/20">
                  {category.items.length}
                </span>
              </h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {category.items.map(groupedItem => (
                  <MenuCard key={groupedItem.baseName} groupedItem={groupedItem} />
                ))}
              </div>
            </div>
          ))
        )}
      </main>



      {/* Cart Drawer */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      {/* Swiggy-style Floating Cart Bar (Desktop Only) */}
      {cartCount > 0 && (
        <div className="fixed bottom-0 left-0 right-0 p-4 md:p-6 bg-gradient-to-t from-white via-white/95 to-transparent z-40 hidden md:block">
          <div className="max-w-5xl mx-auto flex">
            <button 
              onClick={() => setIsCartOpen(true)}
              className="w-full bg-brand-red hover:bg-brand-red/90 text-white font-poppins font-bold py-4 px-6 rounded-2xl shadow-[0_10px_40px_rgba(225,29,72,0.3)] flex justify-between items-center transition-all hover:scale-[1.02] active:scale-95 border border-white/20 backdrop-blur-sm"
            >
              <div className="flex flex-col items-start leading-tight">
                <span className="text-sm font-medium text-white/90 uppercase tracking-wide">{cartCount} Items Added</span>
                <span className="text-xl">₹{cartTotal}</span>
              </div>
              <div className="flex items-center gap-2 text-lg">
                View Order <ShoppingCart size={20} />
              </div>
            </button>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation (Swiggy Style) */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 md:hidden pb-safe flex justify-around items-center pt-2 pb-2 shadow-[0_-4px_10px_rgba(0,0,0,0.05)]">
        <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex flex-col items-center justify-center gap-1 w-16 text-brand-green">
          <ChefHat size={22} />
          <span className="text-[10px] font-semibold">Home</span>
        </button>
        <button onClick={() => {
            const input = document.querySelector('input[type="text"]') as HTMLInputElement;
            if (input) {
              window.scrollTo({ top: 0, behavior: 'smooth' });
              setTimeout(() => input.focus(), 300);
            }
          }} 
          className="flex flex-col items-center justify-center gap-1 w-16 text-brand-muted hover:text-brand-text transition-colors"
        >
          <Search size={22} />
          <span className="text-[10px] font-medium">Search</span>
        </button>
        <button onClick={() => setIsCartOpen(true)} className="flex flex-col items-center justify-center gap-1 w-16 text-brand-muted hover:text-brand-text transition-colors relative">
          <div className="relative">
            <ShoppingCart size={22} />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-brand-red text-white text-[9px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                {cartCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-medium">Cart</span>
        </button>
        <button onClick={() => user ? window.location.href='/my-orders' : window.location.href='/customer-login'} className="flex flex-col items-center justify-center gap-1 w-16 text-brand-muted hover:text-brand-text transition-colors">
          <User size={22} />
          <span className="text-[10px] font-medium">Profile</span>
        </button>
      </div>

      {/* Footer with Hidden Login Links */}
      <footer className="mt-12 py-8 text-center border-t border-gray-200 w-full overflow-hidden">
        <p className="text-gray-400 text-sm mb-4 px-4">© 2026 Yummy Express Cafe. All rights reserved.</p>
        <div className="flex justify-center flex-wrap gap-4 sm:gap-6 text-xs text-gray-300 px-4">
          <a href="/login" className="hover:text-brand-gold transition-colors">Admin Login</a>
          <a href="/staff" className="hover:text-brand-gold transition-colors">Staff Login</a>
        </div>
      </footer>
    </div>
  )
}
