import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, Settings, MapPin, CreditCard, Heart, ShoppingBag, RotateCcw, LogOut, User, Phone } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import CartDrawer from '../../components/customer/CartDrawer';

interface Order {
  id: string;
  total_amount: number;
  status: string;
  created_at: string;
}

interface Profile {
  full_name: string;
  role: string;
  email?: string;
  phone?: string;
}

export default function CustomerOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [userEmail, setUserEmail] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Orders');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const navigate = useNavigate();
  const { addItem, clearCart, items: cartItems } = useCartStore();
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  useEffect(() => {
    fetchMyOrders();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      
      const updates = {
        full_name: editName,
        phone: editPhone,
        updated_at: new Date().toISOString()
      };
      
      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', session.user.id);
        
      if (error) throw error;
      
      setProfile(prev => prev ? { ...prev, ...updates } : null);
      alert('Profile updated successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  async function fetchMyOrders() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        navigate('/login');
        return;
      }
      
      setUserEmail(session.user.email || '');

      // Fetch Profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();
        
      if (profileData) {
        setProfile(profileData);
        setEditName(profileData.full_name || '');
        setEditPhone(profileData.phone || '');
      }

      // Fetch Orders
      const { data, error } = await supabase
        .from('orders')
        .select('id, total_amount, status, created_at')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleReorder = async (e: React.MouseEvent, orderId: string) => {
    e.stopPropagation(); // Prevent navigating to order details
    try {
      // Confirm if cart is not empty
      if (useCartStore.getState().items.length > 0) {
        const confirm = window.confirm("This will clear your current cart. Do you want to continue?");
        if (!confirm) return;
      }

      setLoading(true);
      const { data: orderItems, error } = await supabase
        .from('order_items')
        .select(`
          quantity,
          addons,
          menus (
            id, category_id, name, description, price, image_url, is_veg, is_available, tags, menu_addons (*)
          )
        `)
        .eq('order_id', orderId);

      if (error) throw error;
      if (!orderItems || orderItems.length === 0) {
        alert("Could not fetch items for reorder.");
        return;
      }

      clearCart();
      orderItems.forEach((item: any) => {
        if (item.menus && item.menus.is_available) {
          for (let i = 0; i < item.quantity; i++) {
            addItem(item.menus, item.addons || []);
          }
        }
      });
      
      setIsCartOpen(true);
    } catch (err) {
      console.error('Error reordering:', err);
      alert("Failed to reorder.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Placed': return 'bg-orange-100 text-brand-red';
      case 'Accepted': return 'bg-yellow-100 text-brand-gold';
      case 'Preparing': return 'bg-blue-100 text-blue-600';
      case 'Ready': return 'bg-green-100 text-green-600';
      case 'Served': 
      case 'Completed': return 'bg-emerald-100 text-emerald-700';
      case 'Cancelled': return 'bg-red-100 text-red-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-cream flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#37718e]"></div>
      </div>
    );
  }

  const TABS = [
    { id: 'Orders', icon: ShoppingBag, label: 'Orders' },
    { id: 'Favourites', icon: Heart, label: 'Favourites' },
    { id: 'Payments', icon: CreditCard, label: 'Payments' },
    { id: 'Addresses', icon: MapPin, label: 'Addresses' },
    { id: 'Settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="min-h-screen bg-[#e9ecee] font-inter pb-12">
      {/* Top Navbar / Header */}
      <header className="bg-white p-4 shadow-sm sticky top-0 z-30 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/')}
            className="text-gray-500 hover:text-black transition-colors"
          >
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-xl font-poppins font-bold text-brand-red flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
            Yummy Express
          </h1>
        </div>
      </header>

      {/* Swiggy Style Blue Header */}
      <div className="bg-[#37718e] text-white pt-10 pb-20 px-4 md:px-8">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold mb-2 uppercase">{profile?.full_name || 'My Account'}</h2>
            <p className="text-gray-200 text-sm md:text-base">
              {profile?.phone || '9302592563'} <span className="mx-2">•</span> {profile?.email || userEmail || 'user@example.com'}
            </p>
          </div>
          <div className="flex gap-2 self-start md:self-auto">
            <button className="border border-white/50 px-6 py-2 text-sm font-bold uppercase tracking-wider hover:bg-white hover:text-[#37718e] transition-colors rounded-sm">
              Edit Profile
            </button>
            <button onClick={handleLogout} className="border border-white/50 px-4 py-2 text-sm font-bold uppercase tracking-wider hover:bg-red-500 hover:border-red-500 hover:text-white transition-colors rounded-sm flex items-center gap-2">
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto -mt-8 md:-mt-10 px-4 md:px-8 w-full z-10 relative">
        <div className="bg-white min-h-[60vh] flex flex-col md:flex-row shadow-sm">
          
          {/* Left Sidebar Tabs */}
          <div className="w-full md:w-[280px] bg-gray-50 flex flex-row flex-wrap md:flex-col border-b md:border-b-0 md:border-r border-gray-200 p-4 md:py-6 shrink-0 gap-2 md:gap-0">
            {TABS.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 md:gap-4 px-4 py-2 md:px-6 md:py-5 text-xs sm:text-sm md:text-base font-semibold font-poppins transition-all rounded-full md:rounded-none md:border-r-4 shadow-sm md:shadow-none ${
                    isActive 
                      ? 'bg-brand-green text-white md:bg-white md:text-black md:border-brand-red' 
                      : 'bg-white text-gray-600 border border-gray-200 md:border-transparent md:bg-transparent md:text-gray-500 hover:text-gray-800 hover:bg-gray-100'
                  }`}
                >
                  <div className={`hidden md:flex p-1.5 rounded-full ${isActive ? 'bg-black text-white' : 'bg-gray-200 text-gray-500'}`}>
                    <Icon size={16} />
                  </div>
                  <Icon size={14} className="md:hidden" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Right Content Area */}
          <div className="flex-1 p-6 md:p-10 bg-white">
            {activeTab === 'Orders' && (
              <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                {orders.length === 0 ? (
                  <div className="flex flex-col items-center justify-center text-center py-16">
                    <img 
                      src="https://res.cloudinary.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,h_262/empty-orders-image_dexjyk" 
                      alt="No Orders" 
                      className="h-64 object-contain mb-8 opacity-70 mix-blend-multiply"
                      onError={(e) => {
                        // Fallback generic empty illustration
                        e.currentTarget.src = "https://illustrations.popsy.co/amber/falling.svg";
                      }}
                    />
                    <h3 className="text-xl font-bold text-gray-800 mb-2 font-poppins">No Orders</h3>
                    <p className="text-gray-500 mb-8 max-w-sm">You haven't placed any order yet. Go ahead and find some awesome food!</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <h2 className="text-2xl font-bold font-poppins text-black mb-6">Past Orders</h2>
                    {orders.map(order => (
                      <div 
                        key={order.id} 
                        onClick={() => navigate(`/order/${order.id}`)}
                        className="bg-white border border-gray-200 p-5 cursor-pointer hover:shadow-md transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 group"
                      >
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <span className={`text-xs px-2.5 py-1 font-bold uppercase tracking-wider ${getStatusColor(order.status)}`}>
                              {order.status}
                            </span>
                            <span className="text-sm text-gray-500 flex items-center gap-1 font-medium">
                              <Clock size={14} /> 
                              {new Date(order.created_at).toLocaleDateString()} at {new Date(order.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </span>
                          </div>
                          <p className="text-xs text-gray-400 font-mono group-hover:text-brand-red transition-colors">ID: {order.id.split('-')[0].toUpperCase()}</p>
                        </div>
                        
                        <div className="flex flex-col sm:flex-row items-center justify-between w-full sm:w-auto sm:justify-end gap-3 sm:gap-6 mt-4 sm:mt-0">
                          <span className="font-poppins font-bold text-black text-xl w-full sm:w-auto text-left sm:text-right">
                            ₹{order.total_amount}
                          </span>
                          <div className="flex gap-2 w-full sm:w-auto">
                            <button 
                              onClick={(e) => handleReorder(e, order.id)}
                              className="flex-1 sm:flex-none text-white bg-brand-green hover:bg-gray-800 font-bold text-sm sm:text-xs md:text-sm transition-colors px-4 py-2 flex items-center justify-center gap-1.5 rounded-sm"
                            >
                              <RotateCcw size={14} /> REORDER
                            </button>
                            <button className="flex-1 sm:flex-none text-brand-red hover:text-white font-bold text-sm sm:text-xs md:text-sm transition-colors border border-brand-red hover:bg-brand-red px-4 py-2 rounded-sm text-center">
                              DETAILS
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            
            {activeTab !== 'Orders' && activeTab !== 'Settings' && (
              <div className="flex flex-col items-center justify-center py-32 text-gray-400 animate-in fade-in duration-300">
                <Settings size={48} className="mb-4 opacity-20" />
                <p className="text-lg font-poppins font-medium">{activeTab} section is under construction.</p>
              </div>
            )}
            
            {activeTab === 'Settings' && (
              <div className="animate-in fade-in duration-300 max-w-xl">
                <h2 className="text-2xl font-bold font-poppins text-black mb-6">Profile Settings</h2>
                <div className="space-y-6 bg-gray-50 p-6 rounded-lg border border-gray-200">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="h-5 w-5 text-gray-400" />
                      </div>
                      <input 
                        type="text" 
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-sm focus:outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green transition-all"
                        placeholder="Your full name"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Phone className="h-5 w-5 text-gray-400" />
                      </div>
                      <input 
                        type="tel" 
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-sm focus:outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green transition-all"
                        placeholder="Your phone number"
                      />
                    </div>
                  </div>
                  <button 
                    onClick={handleSaveProfile}
                    disabled={isSaving}
                    className="w-full bg-brand-green hover:bg-black text-white font-bold py-3 px-4 rounded-sm transition-colors mt-4 flex justify-center items-center gap-2"
                  >
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      {/* Floating View Cart Button (Mobile) */}
      {cartCount > 0 && !isCartOpen && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-transparent z-40 md:hidden pointer-events-none">
          <button 
            onClick={() => setIsCartOpen(true)}
            className="w-full bg-brand-gold hover:bg-brand-red text-brand-green font-poppins font-semibold py-4 px-6 rounded-btn shadow-[0_10px_25px_rgba(244,168,37,0.4)] flex justify-between items-center pointer-events-auto transition-transform active:scale-95"
          >
            <span>{cartCount} Items in Cart</span>
            <span>View Cart ➔</span>
          </button>
        </div>
      )}
    </div>
  );
}
