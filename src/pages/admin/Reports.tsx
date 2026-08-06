import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { TrendingUp, Calendar, FileText, Download, Printer, X, Send, BarChart2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { sendWhatsAppBill } from '../../utils/whatsapp';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface Order {
  id: string;
  total_amount: number;
  created_at: string;
  customer_name?: string;
  table_number?: string;
  payment_method?: string;
}

export default function Reports() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [printedOrderId, setPrintedOrderId] = useState<string | null>(null);

  // Stats
  const [dailySales, setDailySales] = useState(0);
  const [monthlySales, setMonthlySales] = useState(0);
  const [yearlySales, setYearlySales] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);
  const [weeklyData, setWeeklyData] = useState<{name: string, sales: number}[]>([]);
  const [paymentData, setPaymentData] = useState<{name: string, value: number}[]>([]);

  const COLORS = ['#F59E0B', '#3B82F6', '#10B981', '#EF4444'];

  useEffect(() => {
    fetchOrders();
  }, []);

  async function fetchOrders() {
    setLoading(true);
    // Fetch all orders except cancelled ones
    const { data, error } = await supabase
      .from('orders')
      .select('id, total_amount, created_at, customer_name, table_number, payment_method')
      .neq('status', 'Cancelled')
      .order('created_at', { ascending: false });

    if (error) {
      console.error(error);
    } else if (data) {
      setOrders(data);
      calculateStats(data);
    }
    setLoading(false);
  }

  function calculateStats(allOrders: Order[]) {
    const now = new Date();
    let daily = 0;
    let monthly = 0;
    let yearly = 0;

    allOrders.forEach(order => {
      const orderDate = new Date(order.created_at);
      
      // Yearly
      if (orderDate.getFullYear() === now.getFullYear()) {
        yearly += order.total_amount;
        
        // Monthly
        if (orderDate.getMonth() === now.getMonth()) {
          monthly += order.total_amount;
          
          // Daily
          if (orderDate.getDate() === now.getDate()) {
            daily += order.total_amount;
          }
        }
      }
    });

    // Calculate weekly data (last 7 days)
    const weekMap = new Map();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      weekMap.set(d.toLocaleDateString('en-US', { weekday: 'short' }), 0);
    }

    let upi = 0; let cash = 0; let card = 0;

    allOrders.forEach(order => {
      const orderDate = new Date(order.created_at);
      const diffTime = Math.abs(now.getTime() - orderDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays <= 7) {
        const dayStr = orderDate.toLocaleDateString('en-US', { weekday: 'short' });
        if (weekMap.has(dayStr)) {
          weekMap.set(dayStr, weekMap.get(dayStr) + order.total_amount);
        }
      }

      if (order.payment_method === 'UPI') upi++;
      else if (order.payment_method === 'Card') card++;
      else cash++;
    });

    const formattedWeekly = Array.from(weekMap, ([name, sales]) => ({ name, sales }));
    setWeeklyData(formattedWeekly);
    
    setPaymentData([
      { name: 'UPI', value: upi },
      { name: 'Cash', value: cash },
      { name: 'Card', value: card }
    ].filter(d => d.value > 0));

    setDailySales(daily);
    setMonthlySales(monthly);
    setYearlySales(yearly);
    setTotalOrders(allOrders.length);
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this order? This action cannot be undone.')) return;
    
    setLoading(true);
    const { error } = await supabase.from('orders').delete().eq('id', id);
    if (error) {
      alert('Error deleting order: ' + error.message);
      setLoading(false);
    } else {
      fetchOrders();
    }
  };

  const exportToCSV = () => {
    if (orders.length === 0) return alert('No data to export');
    
    const headers = ['Order ID', 'Amount (Rs)', 'Date', 'Time'];
    const rows = orders.map(o => {
      const d = new Date(o.created_at);
      return [
        o.id,
        o.total_amount,
        d.toLocaleDateString(),
        d.toLocaleTimeString()
      ].join(',');
    });
    
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `sales_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="max-w-6xl mx-auto pb-10">
      <style>
        {`
          @media print {
            body * { visibility: hidden; }
            #report-area, #report-area * { visibility: visible; }
            #report-area { position: absolute; left: 0; top: 0; width: 100%; }
            .no-print { display: none !important; }
          }
        `}
      </style>
      
      <div className="flex justify-between items-center mb-8 no-print">
        <div>
          <h1 className="text-3xl font-poppins font-bold text-brand-black flex items-center gap-2">
            <TrendingUp className="text-brand-gold" />
            Sales Reports
          </h1>
          <p className="text-gray-500 mt-1">Track your restaurant's performance</p>
        </div>
        
        <div className="flex gap-4">
          <button
            onClick={exportToCSV}
            className="bg-green-100 hover:bg-green-200 text-green-700 font-poppins font-bold py-2 px-4 rounded-btn transition-colors flex items-center gap-2"
          >
            <Download size={18} />
            Excel (CSV)
          </button>
          <button
            onClick={handlePrintPDF}
            className="bg-brand-black hover:bg-gray-900 text-brand-gold font-poppins font-bold py-2 px-4 rounded-btn transition-colors flex items-center gap-2"
          >
            <FileText size={18} />
            Print PDF
          </button>
        </div>
      </div>

      <div id="report-area">
        <h2 className="hidden print:block text-2xl font-bold mb-6 text-center">Yummy Express - Sales Report</h2>
        <p className="hidden print:block text-center text-gray-500 mb-8">Generated on: {new Date().toLocaleString()}</p>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-card shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
                <Calendar size={20} />
              </div>
              <h3 className="text-gray-500 font-medium text-sm">Today's Sales</h3>
            </div>
            <p className="text-3xl font-bold text-brand-black">₹{dailySales.toLocaleString()}</p>
          </div>
          
          <div className="bg-white p-6 rounded-card shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-orange-100 p-2 rounded-lg text-orange-600">
                <Calendar size={20} />
              </div>
              <h3 className="text-gray-500 font-medium text-sm">This Month</h3>
            </div>
            <p className="text-3xl font-bold text-brand-black">₹{monthlySales.toLocaleString()}</p>
          </div>

          <div className="bg-white p-6 rounded-card shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-green-100 p-2 rounded-lg text-green-600">
                <TrendingUp size={20} />
              </div>
              <h3 className="text-gray-500 font-medium text-sm">This Year</h3>
            </div>
            <p className="text-3xl font-bold text-brand-black">₹{yearlySales.toLocaleString()}</p>
          </div>

          <div className="bg-brand-black p-6 rounded-card shadow-sm border border-gray-800">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-gray-800 p-2 rounded-lg text-brand-gold">
                <FileText size={20} />
              </div>
              <h3 className="text-gray-400 font-medium text-sm">Total Orders</h3>
            </div>
            <p className="text-3xl font-bold text-brand-white">{totalOrders.toLocaleString()}</p>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8 no-print">
          <div className="lg:col-span-2 bg-white p-6 rounded-card shadow-sm border border-gray-100">
            <h3 className="font-poppins font-bold text-brand-black text-lg mb-4 flex items-center gap-2">
              <BarChart2 className="text-brand-gold" /> Weekly Revenue Trend
            </h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6B7280'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B7280'}} tickFormatter={(value) => `₹${value}`} />
                  <RechartsTooltip cursor={{fill: '#F3F4F6'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                  <Bar dataKey="sales" fill="#F59E0B" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="bg-white p-6 rounded-card shadow-sm border border-gray-100">
            <h3 className="font-poppins font-bold text-brand-black text-lg mb-4 flex items-center gap-2">
              <PieChart className="text-brand-orange w-5 h-5" /> Payment Methods
            </h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={paymentData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {paymentData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-4 mt-2 text-sm font-medium text-gray-600">
              {paymentData.map((e, index) => (
                <div key={e.name} className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[index % COLORS.length]}}></div>
                  {e.name}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Detailed Table */}
        <div className="bg-white rounded-card shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h3 className="font-poppins font-bold text-brand-black text-lg">Recent Transactions</h3>
          </div>
          {loading ? (
            <div className="p-8 text-center text-gray-500">Loading data...</div>
          ) : (
            <div className="overflow-x-auto max-h-[500px]">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-gray-50">
                  <tr className="border-b border-gray-200 text-sm font-semibold text-gray-600 bg-gray-50">
                    <th className="p-4">Date & Time</th>
                    <th className="p-4">Order ID</th>
                    <th className="p-4">Customer Details</th>
                    <th className="p-4">Payment</th>
                    <th className="p-4 text-right">Amount (₹)</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => {
                    const d = new Date(order.created_at);
                    return (
                      <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                        <td className="p-4">
                          <div className="text-brand-black font-medium">{d.toLocaleDateString()}</div>
                          <div className="text-gray-500 text-xs">{d.toLocaleTimeString()}</div>
                        </td>
                        <td className="p-4 text-gray-500 text-sm font-mono">{order.id.split('-')[0].toUpperCase()}</td>
                        <td className="p-4">
                          <div className="font-semibold text-gray-800">{order.customer_name || 'Walk-in'}</div>
                          <div className="text-xs text-gray-500">Table: {order.table_number || 'Takeaway'}</div>
                        </td>
                        <td className="p-4">
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full font-medium">
                            {order.payment_method || 'Cash'}
                          </span>
                        </td>
                        <td className="p-4 text-right font-bold text-brand-black">₹{order.total_amount.toFixed(2)}</td>
                        <td className="p-4 text-center">
                          <div className="flex justify-center gap-2">
                            <button 
                              onClick={() => setPrintedOrderId(order.id)}
                              className="text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 p-2 rounded-md transition-colors"
                              title="Review / Print Bill"
                            >
                              👁️ Review
                            </button>
                            <button 
                              onClick={() => handleDelete(order.id)}
                              className="text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 p-2 rounded-md transition-colors"
                              title="Delete Order"
                            >
                              🗑️ Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-gray-500">No completed orders found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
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
              <div className="h-[60vh] bg-gray-100 p-0 flex justify-center rounded-lg overflow-hidden">
                {/* Iframe renders the bill preview */}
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
