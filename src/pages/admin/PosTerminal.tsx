import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Minus, Printer, Menu as MenuIcon, X, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { sendWhatsAppBill } from '../../utils/whatsapp';

interface Category {
  id: string;
  name: string;
}

interface Menu {
  id: string;
  category_id: string;
  name: string;
  price: number;
  is_veg: boolean;
}

interface CartItem {
  menu: Menu;
  quantity: number;
}

export default function PosTerminal() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [menus, setMenus] = useState<Menu[]>([]);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderType, setOrderType] = useState<'Dine-in' | 'Takeaway'>('Dine-in');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMenuPopupOpen, setIsMenuPopupOpen] = useState(false);
  const [printedOrderId, setPrintedOrderId] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    const { data: cats } = await supabase.from('categories').select('*').order('display_order');
    if (cats) {
      setCategories(cats);
      if (cats.length > 0) setActiveCategoryId(cats[0].id);
    }
    const { data: items } = await supabase.from('menus').select('*').eq('is_available', true);
    if (items) setMenus(items);
  }

  const addToCart = (menu: Menu) => {
    setCart(prev => {
      const existing = prev.find(i => i.menu.id === menu.id);
      if (existing) {
        return prev.map(i => i.menu.id === menu.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { menu, quantity: 1 }];
    });
  };

  const updateQuantity = (menuId: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.menu.id === menuId) {
        return { ...i, quantity: Math.max(0, i.quantity + delta) };
      }
      return i;
    }).filter(i => i.quantity > 0));
  };

  const total = cart.reduce((sum, item) => sum + (item.menu.price * item.quantity), 0);

  const placeOrder = async () => {
    if (cart.length === 0) return alert('Cart is empty!');
    setLoading(true);

    try {
      // 1. Create Order
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert([{
          customer_name: customerName || 'Walk-in Customer',
          customer_phone: customerPhone || null,
          table_number: orderType === 'Dine-in' ? (tableNumber || 'Counter') : 'Takeaway',
          total_amount: total,
          status: 'Accepted', // Instantly accepted since staff punched it
        }])
        .select()
        .single();

      if (orderError) throw orderError;

      // 2. Create Order Items
      const orderItems = cart.map(item => ({
        order_id: order.id,
        menu_id: item.menu.id,
        quantity: item.quantity,
        price_at_time: item.menu.price
      }));

      const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
      if (itemsError) throw itemsError;

      // 3. Open Print Window (Modal)
      setPrintedOrderId(order.id);

      // 4. Reset Cart
      setCart([]);
      setCustomerName('');
      setCustomerPhone('');
      setTableNumber('');
      setOrderType('Dine-in');
      setSearchQuery('');
    } catch (err) {
      console.error(err);
      alert('Error placing order');
    } finally {
      setLoading(false);
    }
  };

  const activeMenus = menus.filter(m => {
    if (searchQuery) {
      return m.name.toLowerCase().includes(searchQuery.toLowerCase());
    }
    return m.category_id === activeCategoryId;
  });

  const groupedCategories = categories.map(cat => ({
    ...cat,
    count: menus.filter(m => m.category_id === cat.id).length
  })).filter(c => c.count > 0);

  return (
    <div className="flex flex-col lg:flex-row h-auto lg:h-[calc(100vh-80px)] -mx-4 md:-mx-6 -my-4 md:-my-8 overflow-y-auto lg:overflow-hidden bg-gray-50 relative custom-scrollbar">
      
      {/* Left Area: Menu Selection */}
      <div className="w-full lg:w-[65%] h-[55vh] lg:h-full flex flex-col border-b lg:border-b-0 lg:border-r border-gray-200 relative z-0">
        
        {/* Search Bar */}
        <div className="p-2 md:p-4 bg-white border-b border-gray-200 shrink-0 shadow-sm">
          <input
            type="text"
            placeholder="Search menu items..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2.5 md:py-3 bg-gray-100 border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-gold text-base md:text-lg"
          />
        </div>

        {/* Categories Tab (Hidden on small screens since we will use the popup) */}
        {!searchQuery && (
          <div className="hidden lg:flex overflow-x-auto p-3 md:p-4 gap-2 bg-white border-b border-gray-200 shrink-0">
            {categories.map(c => (
              <button
                key={c.id}
                onClick={() => setActiveCategoryId(c.id)}
                className={`px-4 md:px-6 py-2 md:py-3 rounded-full font-poppins font-semibold text-sm md:text-base whitespace-nowrap transition-colors ${
                  activeCategoryId === c.id 
                    ? 'bg-brand-black text-brand-gold' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}

        {/* Menu Grid */}
        <div className="flex-1 overflow-y-auto p-2 md:p-6 custom-scrollbar relative">
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2 md:gap-4 pb-20 lg:pb-0">
            {activeMenus.map(menu => (
              <button
                key={menu.id}
                onClick={() => addToCart(menu)}
                className="bg-white border border-gray-200 p-3 md:p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow hover:border-brand-gold text-left flex flex-col min-h-[100px]"
              >
                <div className="flex justify-between items-start mb-2 w-full">
                  <div className={`w-3 h-3 rounded-full mt-1 shrink-0 ${menu.is_veg ? 'bg-green-500' : 'bg-red-500'}`} />
                  <span className="font-bold text-brand-orange text-sm md:text-base">₹{menu.price}</span>
                </div>
                <h3 className="font-semibold text-brand-black text-sm md:text-base leading-tight mb-1 line-clamp-2">{menu.name}</h3>
              </button>
            ))}
          </div>
        </div>

        {/* Floating MENU Button (Mobile only) positioned inside Menu Area */}
        {groupedCategories.length > 0 && !searchQuery && (
          <button
            onClick={() => setIsMenuPopupOpen(true)}
            className="lg:hidden absolute bottom-4 right-4 bg-brand-black text-brand-white px-5 py-2.5 rounded-full shadow-[0_10px_25px_rgba(0,0,0,0.3)] flex items-center gap-2 font-poppins font-semibold hover:bg-gray-800 transition-transform active:scale-95 z-20 border border-gray-700"
          >
            <MenuIcon size={16} /> MENU
          </button>
        )}
      </div>

      {/* Right Area: Current Bill */}
      <div className="w-full lg:w-[35%] min-h-[60vh] lg:min-h-0 lg:h-full bg-white flex flex-col shadow-[-4px_0_15px_rgba(0,0,0,0.05)] z-10 relative">
        <div className="p-2 md:p-4 bg-brand-black text-brand-gold text-center font-poppins font-bold text-sm md:text-xl shrink-0">
          Current Order
        </div>

        {/* Order Details Form */}
        <div className="p-2 md:p-4 border-b border-gray-200 space-y-2 bg-gray-50 shrink-0">
          <div className="flex bg-white rounded-md border border-gray-200 p-1 shadow-sm">
            {(['Dine-in', 'Takeaway'] as const).map(type => (
              <button
                key={type}
                onClick={() => setOrderType(type)}
                className={`flex-1 py-1 md:py-1.5 text-xs md:text-sm font-semibold rounded-md transition-colors ${
                  orderType === type ? 'bg-brand-gold text-brand-black shadow-sm' : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Customer Name"
              value={customerName}
              onChange={e => setCustomerName(e.target.value)}
              className="w-full px-2 md:px-3 py-1.5 md:py-2 bg-white border border-gray-200 rounded-md text-xs md:text-sm focus:outline-none focus:ring-1 focus:ring-brand-gold"
            />
          </div>
          <div className="flex gap-2">
            <input
              type="tel"
              placeholder="Phone Number"
              value={customerPhone}
              onChange={e => setCustomerPhone(e.target.value.replace(/[^0-9+]/g, ''))}
              maxLength={13}
              className="w-full px-2 md:px-3 py-1.5 md:py-2 bg-white border border-gray-200 rounded-md text-xs md:text-sm focus:outline-none focus:ring-1 focus:ring-brand-gold"
            />
            {orderType === 'Dine-in' && (
              <input
                type="text"
                placeholder="Table No"
                value={tableNumber}
                onChange={e => setTableNumber(e.target.value)}
                className="w-20 md:w-24 px-2 md:px-3 py-1.5 md:py-2 bg-white border border-gray-200 rounded-md text-xs md:text-sm focus:outline-none focus:ring-1 focus:ring-brand-gold"
              />
            )}
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-2 md:p-4 space-y-3 custom-scrollbar">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
              <span className="text-3xl md:text-4xl mb-1 md:mb-2 opacity-50">🛒</span>
              <p className="text-xs md:text-sm">Tap items to add</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.menu.id} className="flex justify-between items-center gap-2">
                <div className="flex-1">
                  <h4 className="font-semibold text-brand-black text-sm line-clamp-1">{item.menu.name}</h4>
                  <p className="text-gray-500 text-xs">₹{item.menu.price}</p>
                </div>
                <div className="flex items-center gap-1 md:gap-2 bg-gray-100 rounded-full p-0.5 md:p-1">
                  <button onClick={() => updateQuantity(item.menu.id, -1)} className="w-5 h-5 md:w-6 md:h-6 flex items-center justify-center bg-white rounded-full shadow-sm text-gray-600 hover:text-red-500">
                    <Minus size={12} className="md:w-3.5 md:h-3.5" />
                  </button>
                  <span className="font-bold text-xs md:text-sm w-3 md:w-4 text-center">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.menu.id, 1)} className="w-5 h-5 md:w-6 md:h-6 flex items-center justify-center bg-white rounded-full shadow-sm text-gray-600 hover:text-green-500">
                    <Plus size={12} className="md:w-3.5 md:h-3.5" />
                  </button>
                </div>
                <div className="font-bold text-brand-black w-12 md:w-16 text-right text-sm">
                  ₹{item.menu.price * item.quantity}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Checkout Footer */}
        <div className="p-2 md:p-4 bg-gray-50 border-t border-gray-200 shrink-0">
          <div className="flex justify-between items-center mb-2 md:mb-4">
            <span className="text-gray-600 font-semibold text-xs md:text-base">Total Amount</span>
            <span className="text-xl md:text-2xl font-bold text-brand-orange">₹{total}</span>
          </div>
          <button
            onClick={placeOrder}
            disabled={cart.length === 0 || loading}
            className="w-full bg-brand-black hover:bg-gray-900 text-brand-gold font-bold py-2.5 md:py-4 rounded-xl flex justify-center items-center gap-2 transition-transform active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 text-sm md:text-lg shadow-lg"
          >
            <Printer size={18} className="md:w-5 md:h-5" />
            {loading ? 'Processing...' : 'Charge & Print Bill'}
          </button>
        </div>
      </div>

      {/* Swiggy-style Menu Category Popup */}
      <AnimatePresence>
        {isMenuPopupOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuPopupOpen(false)}
              className="absolute inset-0 bg-black/60 z-50 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="absolute top-[10%] right-4 w-72 max-h-[50%] bg-brand-black text-brand-white rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden border border-gray-800"
            >
              <div className="flex justify-between items-center p-4 border-b border-gray-800 bg-gray-900">
                <h3 className="font-poppins font-bold text-brand-gold">Menu</h3>
                <button onClick={() => setIsMenuPopupOpen(false)} className="text-gray-400 hover:text-white">
                  <X size={20} />
                </button>
              </div>
              <div className="overflow-y-auto flex-1 p-2 custom-scrollbar">
                {groupedCategories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setActiveCategoryId(cat.id);
                      setIsMenuPopupOpen(false);
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-gray-800 rounded-xl transition-colors flex justify-between items-center group"
                  >
                    <span className="font-medium text-gray-200 group-hover:text-brand-white text-sm">{cat.name}</span>
                    <span className="text-brand-gold text-xs font-bold">{cat.count}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Print Bill Modal */}
      <AnimatePresence>
        {printedOrderId && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-2xl w-full max-w-sm flex flex-col shadow-2xl overflow-hidden border border-gray-200"
            >
              <div className="p-4 bg-brand-black text-brand-gold flex justify-between items-center shrink-0">
                <h3 className="font-poppins font-bold flex items-center gap-2">
                  <Printer size={18} /> Order Placed
                </h3>
                <button onClick={() => setPrintedOrderId(null)} className="text-gray-400 hover:text-white transition-colors">
                  <X size={20} />
                </button>
              </div>
              <div className="h-[60vh] bg-gray-100 p-0 flex justify-center rounded-lg overflow-hidden">
                {/* Iframe renders the bill preview and handles auto-print logic */}
                <iframe 
                  id="bill-frame"
                  src={`/admin/print/${printedOrderId}?preview=true`} 
                  className="w-full max-w-[320px] h-full border-none bg-white overflow-hidden scrollbar-hide"
                  style={{ overflow: 'hidden' }}
                />
              </div>
              <div className="p-4 bg-gray-50 border-t flex gap-3 shrink-0">
                <button 
                  onClick={() => setPrintedOrderId(null)} 
                  className="flex-1 py-3 font-semibold text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-xl transition-colors text-xs md:text-sm"
                >
                  Close & New
                </button>
                <button 
                  onClick={() => sendWhatsAppBill(printedOrderId)} 
                  className="flex-1 py-3 font-bold text-white bg-green-500 hover:bg-green-600 rounded-xl transition-colors shadow-md text-xs md:text-sm flex items-center justify-center gap-1 md:gap-2"
                >
                  <Send size={16} /> <span className="hidden sm:inline">WhatsApp</span>
                </button>
                <button 
                  onClick={() => {
                    const iframe = document.getElementById('bill-frame') as HTMLIFrameElement;
                    if (iframe && iframe.contentWindow) {
                      iframe.contentWindow.print();
                    }
                  }} 
                  className="flex-1 py-3 font-bold text-brand-black bg-brand-gold hover:bg-brand-orange rounded-xl transition-colors shadow-md text-xs md:text-sm flex items-center justify-center gap-1 md:gap-2"
                >
                  <Printer size={16} /> <span className="hidden sm:inline">Print Again</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
