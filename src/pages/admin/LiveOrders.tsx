import { useState, useEffect, useRef } from 'react';
import { supabase } from '../../lib/supabase';
import { Clock, CheckCircle, BellRing, Printer, X, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { sendWhatsAppBill } from '../../utils/whatsapp';

interface Order {
  id: string;
  table_number: string;
  customer_name: string;
  total_amount: number;
  status: string;
  created_at: string;
  order_items: {
    id: string;
    quantity: number;
    price_at_time: number;
    menus: { name: string };
  }[];
}

interface ServiceRequest {
  id: string;
  table_number: string;
  status: string;
  created_at: string;
}

export default function LiveOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([]);
  const prevOrdersRef = useRef<number>(0);
  const prevRequestsRef = useRef<number>(0);
  const [printedOrderId, setPrintedOrderId] = useState<string | null>(null);

  useEffect(() => {
    fetchLiveOrders();
    fetchServiceRequests();

    // Setup Realtime Subscription for Orders
    const orderSub = supabase
      .channel('public:orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        fetchLiveOrders();
      })
      .subscribe();

    // Setup Realtime Subscription for Service Requests
    const reqSub = supabase
      .channel('public:service_requests')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'service_requests' }, () => {
        fetchServiceRequests();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(orderSub);
      supabase.removeChannel(reqSub);
    };
  }, []);

  const playAlertSound = () => {
    try {
      // Create a simple beep sound using AudioContext
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.value = 800; // Hz
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.05);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.5);
    } catch (e) {
      console.log('Audio disabled by browser auto-play policy');
    }
  };

  async function fetchLiveOrders() {
    const { data } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (
          id, quantity, price_at_time,
          menus ( name )
        )
      `)
      .neq('status', 'Completed')
      .neq('status', 'Cancelled')
      .order('created_at', { ascending: false });

    if (data) {
      setOrders(data as unknown as Order[]);
      // Check if new order arrived
      if (prevOrdersRef.current > 0 && data.length > prevOrdersRef.current) {
        playAlertSound();
      }
      prevOrdersRef.current = data.length;
    }
  }

  async function fetchServiceRequests() {
    const { data } = await supabase
      .from('service_requests')
      .select('*')
      .eq('status', 'pending')
      .order('created_at', { ascending: true });

    if (data) {
      setServiceRequests(data);
      // Check if new request arrived
      if (prevRequestsRef.current > 0 && data.length > prevRequestsRef.current) {
        playAlertSound();
      }
      prevRequestsRef.current = data.length;
    }
  }

  const updateStatus = async (orderId: string, newStatus: string) => {
    await supabase.from('orders').update({ status: newStatus }).eq('id', orderId);
    fetchLiveOrders();
  };

  const resolveRequest = async (id: string) => {
    await supabase.from('service_requests').update({ status: 'resolved' }).eq('id', id);
    fetchServiceRequests();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Placed': return 'bg-orange-100 text-brand-orange border-orange-200';
      case 'Accepted': return 'bg-yellow-100 text-brand-gold border-yellow-200';
      case 'Preparing': return 'bg-blue-100 text-blue-600 border-blue-200';
      case 'Ready': return 'bg-green-100 text-green-600 border-green-200';
      case 'Served': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      default: return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] overflow-hidden">
      
      {/* Waiter Bell / Service Requests Area */}
      {serviceRequests.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex-shrink-0 animate-pulse-slow">
          <h3 className="text-red-700 font-bold font-poppins flex items-center gap-2 mb-3">
            <BellRing size={20} /> Action Required: Waiter Called
          </h3>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {serviceRequests.map(req => (
              <div key={req.id} className="bg-white border border-red-100 p-3 rounded-lg flex items-center gap-4 shadow-sm shrink-0 min-w-[200px] justify-between">
                <div>
                  <p className="font-bold text-gray-900">Table {req.table_number}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(req.created_at).toLocaleTimeString()}
                  </p>
                </div>
                <button 
                  onClick={() => resolveRequest(req.id)}
                  className="bg-green-100 text-green-700 p-2 rounded-full hover:bg-green-200 transition-colors"
                  title="Mark as Resolved"
                >
                  <CheckCircle size={20} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Kanban Board Columns */}
      <div className="flex gap-6 overflow-x-auto flex-1 items-start pb-6">
        {['Placed', 'Preparing', 'Ready', 'Served'].map(columnStatus => {
          const columnOrders = orders.filter(o => {
            if (columnStatus === 'Placed') return ['Placed', 'Accepted'].includes(o.status);
            return o.status === columnStatus;
          });

          return (
            <div key={columnStatus} className="min-w-[320px] max-w-[350px] w-full bg-gray-50 rounded-card shadow-sm border border-gray-200 p-4 flex flex-col h-full">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-poppins font-bold text-lg text-brand-black">{columnStatus}</h3>
                <span className="bg-gray-200 text-gray-600 text-sm font-bold px-2 py-1 rounded-full">
                  {columnOrders.length}
                </span>
              </div>

              <div className="flex-1 overflow-y-auto space-y-4 pr-1">
                {columnOrders.length === 0 ? (
                  <div className="text-center text-gray-400 py-8 font-inter text-sm border-2 border-dashed border-gray-200 rounded-lg">
                    No orders {columnStatus.toLowerCase()}
                  </div>
                ) : (
                  columnOrders.map(order => (
                    <div key={order.id} className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 relative cursor-pointer hover:shadow-md transition-shadow">
                      
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2">
                          <span className="bg-brand-black text-brand-gold font-bold w-10 h-10 flex items-center justify-center rounded-full text-sm">
                            T{order.table_number || '?'}
                          </span>
                          <div>
                            <p className="font-semibold text-brand-black line-clamp-1 text-sm">{order.customer_name || 'Guest'}</p>
                            <span className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                              <Clock size={12} /> 
                              {new Date(order.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </span>
                          </div>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-md border font-semibold ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </div>

                      <div className="border-t border-gray-100 pt-3 mb-4 space-y-2">
                        {order.order_items?.map(item => (
                          <div key={item.id} className="flex justify-between text-sm font-inter">
                            <span className="text-gray-700"><span className="font-semibold text-gray-900">{item.quantity}x</span> {item.menus?.name}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        {order.status === 'Placed' && (
                          <button onClick={() => updateStatus(order.id, 'Accepted')} className="flex-1 bg-brand-gold hover:bg-brand-orange text-brand-black font-semibold py-2 rounded-btn text-sm transition-colors">
                            Accept
                          </button>
                        )}
                        {order.status === 'Accepted' && (
                          <button onClick={() => updateStatus(order.id, 'Preparing')} className="flex-1 bg-blue-100 hover:bg-blue-200 text-blue-700 font-semibold py-2 rounded-btn text-sm transition-colors">
                            Start Cooking
                          </button>
                        )}
                        {order.status === 'Preparing' && (
                          <button onClick={() => updateStatus(order.id, 'Ready')} className="flex-1 bg-green-100 hover:bg-green-200 text-green-700 font-semibold py-2 rounded-btn text-sm transition-colors">
                            Mark Ready
                          </button>
                        )}
                        {order.status === 'Ready' && (
                          <>
                            <button onClick={() => updateStatus(order.id, 'Served')} className="flex-1 bg-brand-black hover:bg-gray-800 text-brand-gold font-semibold py-2 rounded-btn text-sm transition-colors flex justify-center items-center gap-2">
                              <CheckCircle size={16} /> Serve
                            </button>
                            <button onClick={() => setPrintedOrderId(order.id)} className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 rounded-btn text-sm transition-colors flex justify-center items-center gap-2" title="Print Bill">
                              🖨️ Print
                            </button>
                          </>
                        )}
                        {order.status === 'Served' && (
                          <button onClick={() => setPrintedOrderId(order.id)} className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 rounded-btn text-sm transition-colors flex justify-center items-center gap-2">
                            🖨️ Print Bill
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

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
                  <Printer size={18} /> Order Details
                </h3>
                <button onClick={() => setPrintedOrderId(null)} className="text-gray-400 hover:text-white transition-colors">
                  <X size={20} />
                </button>
              </div>
              <div className="h-[55vh] bg-gray-100 p-3 flex justify-center">
                <iframe 
                  id="bill-frame"
                  src={`/admin/print/${printedOrderId}`} 
                  className="w-full max-w-[58mm] h-full border-none bg-white shadow-sm"
                />
              </div>
              <div className="p-4 bg-gray-50 border-t flex gap-3 shrink-0">
                <button 
                  onClick={() => setPrintedOrderId(null)} 
                  className="flex-1 py-3 font-semibold text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-xl transition-colors text-xs md:text-sm"
                >
                  Close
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
                  <Printer size={16} /> <span className="hidden sm:inline">Print</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
