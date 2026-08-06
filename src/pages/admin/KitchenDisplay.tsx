import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { ChefHat, CheckCircle2, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface OrderItem {
  id: string;
  quantity: number;
  addons: any[];
  menus: {
    name: string;
  };
}

interface Order {
  id: string;
  created_at: string;
  status: string;
  customer_name: string;
  table_number: string;
  order_items: OrderItem[];
}

export default function KitchenDisplay() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeTab, setActiveTab] = useState<'new' | 'cooking'>('new');

  useEffect(() => {
    fetchActiveOrders();

    const channel = supabase
      .channel('kds_orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        fetchActiveOrders();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  async function fetchActiveOrders() {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        id, created_at, status, customer_name, table_number,
        order_items (
          id, quantity, addons,
          menus (name)
        )
      `)
      .in('status', ['Placed', 'Preparing'])
      .order('created_at', { ascending: true });

    if (data) setOrders(data as unknown as Order[]);
    if (error) console.error(error);
  }

  async function updateStatus(orderId: string, newStatus: string) {
    const { error } = await supabase.from('orders').update({ status: newStatus }).eq('id', orderId);
    if (!error) {
      setOrders(orders.filter(o => o.id !== orderId || (newStatus !== 'Ready' && newStatus !== 'Served')));
      fetchActiveOrders(); // refresh to be sure
    }
  }

  const newOrders = orders.filter(o => o.status === 'Placed');
  const preparingOrders = orders.filter(o => o.status === 'Preparing');

  const OrderCard = ({ order, isPreparing }: { order: Order, isPreparing: boolean }) => {
    const waitTimeMinutes = Math.floor((new Date().getTime() - new Date(order.created_at).getTime()) / 60000);
    
    return (
      <motion.div 
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className={`bg-gray-800 rounded-xl p-4 shadow-lg border-l-4 ${isPreparing ? 'border-brand-orange' : 'border-blue-500'}`}
      >
        <div className="flex justify-between items-start mb-3 border-b border-gray-700 pb-2">
          <div>
            <span className="bg-gray-700 text-gray-300 text-xs px-2 py-1 rounded font-mono">#{order.id.split('-')[0].toUpperCase()}</span>
            <h3 className="text-white font-bold text-lg mt-1">{order.table_number === 'Takeaway' ? 'Takeaway' : `Table ${order.table_number}`}</h3>
          </div>
          <div className={`flex items-center gap-1 text-sm font-bold ${waitTimeMinutes > 15 ? 'text-red-400 animate-pulse' : 'text-gray-400'}`}>
            <Clock size={16} /> {waitTimeMinutes}m
          </div>
        </div>

        <ul className="space-y-2 mb-4">
          {order.order_items.map((item, idx) => (
            <li key={idx} className="text-gray-200">
              <div className="flex items-start gap-2">
                <span className="font-bold text-brand-gold bg-gray-900 px-2 py-0.5 rounded text-sm">{item.quantity}x</span>
                <div>
                  <span className="font-semibold text-white">{item.menus?.name || 'Unknown Item'}</span>
                  {item.addons && item.addons.length > 0 && (
                    <p className="text-xs text-gray-400 mt-0.5">
                      + {item.addons.map(a => a.name).join(', ')}
                    </p>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-3 flex">
          {isPreparing ? (
            <button 
              onClick={() => updateStatus(order.id, 'Ready')}
              className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors text-lg shadow-md"
            >
              <CheckCircle2 size={24} /> MARK READY
            </button>
          ) : (
            <button 
              onClick={() => updateStatus(order.id, 'Preparing')}
              className="w-full bg-brand-gold hover:bg-brand-orange text-brand-black font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors text-lg shadow-md"
            >
              <ChefHat size={24} /> START COOKING
            </button>
          )}
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white font-inter">
      {/* Header */}
      <header className="bg-black p-4 flex justify-between items-center shadow-md border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="bg-brand-gold p-2 rounded-lg">
            <ChefHat size={28} className="text-black" />
          </div>
          <div>
            <h1 className="text-2xl font-poppins font-bold text-white">Kitchen Display System</h1>
            <p className="text-gray-400 text-sm">Yummy Express</p>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="text-center bg-gray-800 px-4 py-2 rounded-lg border border-gray-700">
            <p className="text-xs text-gray-400 uppercase font-bold">New</p>
            <p className="text-xl font-bold text-blue-400">{newOrders.length}</p>
          </div>
          <div className="text-center bg-gray-800 px-4 py-2 rounded-lg border border-gray-700">
            <p className="text-xs text-gray-400 uppercase font-bold">Cooking</p>
            <p className="text-xl font-bold text-brand-orange">{preparingOrders.length}</p>
          </div>
        </div>
      </header>

      {/* Mobile Tabs */}
      <div className="lg:hidden flex bg-gray-900 mx-4 md:mx-6 mt-4 p-1 rounded-xl">
        <button 
          onClick={() => setActiveTab('new')}
          className={`flex-1 py-3 text-sm font-bold font-poppins rounded-lg transition-colors flex items-center justify-center gap-2 ${activeTab === 'new' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-400 hover:text-white'}`}
        >
          NEW ORDERS <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs">{newOrders.length}</span>
        </button>
        <button 
          onClick={() => setActiveTab('cooking')}
          className={`flex-1 py-3 text-sm font-bold font-poppins rounded-lg transition-colors flex items-center justify-center gap-2 ${activeTab === 'cooking' ? 'bg-brand-orange text-black shadow-md' : 'text-gray-400 hover:text-white'}`}
        >
          COOKING <span className="bg-black/20 px-2 py-0.5 rounded-full text-xs">{preparingOrders.length}</span>
        </button>
      </div>

      {/* Kanban Board */}
      <div className="p-4 md:p-6 h-[calc(100vh-160px)] lg:h-[calc(100vh-80px)] overflow-hidden flex flex-col lg:flex-row gap-6">
        
        {/* NEW ORDERS COLUMN */}
        <div className={`flex-1 flex flex-col bg-gray-950 rounded-2xl border border-gray-800 overflow-hidden shadow-xl ${activeTab === 'new' ? 'flex' : 'hidden lg:flex'}`}>
          <div className="bg-blue-600/20 border-b border-blue-500/30 p-4">
            <h2 className="font-poppins font-bold text-xl text-blue-400 flex items-center gap-2">
              NEW ORDERS <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">{newOrders.length}</span>
            </h2>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
            <AnimatePresence>
              {newOrders.map(order => (
                <OrderCard key={order.id} order={order} isPreparing={false} />
              ))}
            </AnimatePresence>
            {newOrders.length === 0 && (
              <div className="h-full flex items-center justify-center text-gray-600">No new orders</div>
            )}
          </div>
        </div>

        {/* PREPARING COLUMN */}
        <div className={`flex-1 flex flex-col bg-gray-950 rounded-2xl border border-gray-800 overflow-hidden shadow-xl ${activeTab === 'cooking' ? 'flex' : 'hidden lg:flex'}`}>
          <div className="bg-orange-600/20 border-b border-orange-500/30 p-4">
            <h2 className="font-poppins font-bold text-xl text-brand-orange flex items-center gap-2">
              COOKING <span className="bg-brand-orange text-black text-xs px-2 py-1 rounded-full">{preparingOrders.length}</span>
            </h2>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
            <AnimatePresence>
              {preparingOrders.map(order => (
                <OrderCard key={order.id} order={order} isPreparing={true} />
              ))}
            </AnimatePresence>
            {preparingOrders.length === 0 && (
              <div className="h-full flex items-center justify-center text-gray-600">No orders currently cooking</div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
