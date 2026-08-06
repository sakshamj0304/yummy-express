import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import QRCode from 'react-qr-code';

interface OrderItem {
  id: string;
  quantity: number;
  price_at_time: number;
  menus: { name: string };
}

interface Order {
  id: string;
  customer_name: string;
  table_number: string;
  total_amount: number;
  status: string;
  created_at: string;
  order_items: OrderItem[];
}

interface Settings {
  restaurant_name: string;
  address: string;
  gst_number: string;
  upi_id: string;
  thank_you_message: string;
}

export default function PrintBill() {
  const { id } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const isPreview = new URLSearchParams(window.location.search).get('preview') === 'true';

  useEffect(() => {
    async function fetchData() {
      // Fetch Settings
      const { data: settingsData } = await supabase.from('restaurant_settings').select('*').limit(1).single();
      if (settingsData) setSettings(settingsData);
      else {
        // Fallback
        setSettings({
          restaurant_name: 'Yummy Express',
          address: '',
          gst_number: '',
          upi_id: '',
          thank_you_message: 'Thank You!'
        });
      }

      // Fetch Order
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (
            id, quantity, price_at_time,
            menus (name)
          )
        `)
        .eq('id', id)
        .single();

      if (error) {
        console.error(error);
        return;
      }
      setOrder(data as Order);
      
      // Auto-print when data is loaded (only if not in preview mode)
      if (!isPreview) {
        setTimeout(() => {
          window.print();
        }, 500);
      }
    }
    fetchData();
  }, [id]);

  if (!order || !settings) return <div className="p-4">Loading Bill...</div>;

  // Generate UPI URL: upi://pay?pa=UPI_ID&pn=RESTAURANT_NAME&am=AMOUNT&cu=INR
  const upiUrl = settings.upi_id ? `upi://pay?pa=${settings.upi_id}&pn=${encodeURIComponent(settings.restaurant_name)}&am=${order.total_amount}&cu=INR` : '';

  return (
    <div className="bg-white text-black min-h-screen">
      <style>
        {`
          @media print {
            @page {
              margin: 0;
              size: 58mm auto; /* standard 58mm thermal printer roll */
            }
            body {
              width: 58mm;
              padding: 2mm;
              font-size: 12px;
              font-family: 'Courier New', Courier, monospace;
            }
            .no-print {
              display: none !important;
            }
          }
          
          /* Screen preview styles */
          .preview-container {
            width: ${isPreview ? '100%' : '58mm'};
            margin: ${isPreview ? '0' : '20px auto'};
            padding: ${isPreview ? '10px 15px' : '10px'};
            border: ${isPreview ? 'none' : '1px solid #ccc'};
            font-family: 'Courier New', Courier, monospace;
            background: white;
            box-shadow: ${isPreview ? 'none' : '0 4px 6px -1px rgb(0 0 0 / 0.1)'};
          }
          
          /* Hide scrollbars for preview */
          ::-webkit-scrollbar {
            display: none;
          }
        `}
      </style>

      {/* Screen only buttons */}
      {!isPreview && (
        <div className="no-print p-4 bg-gray-100 flex justify-center gap-4 mb-4">
          <button onClick={() => window.print()} className="bg-black text-white px-4 py-2 rounded font-bold">
            Print Now
          </button>
          <button onClick={() => window.close()} className="bg-gray-300 text-black px-4 py-2 rounded">
            Close
          </button>
        </div>
      )}

      <div className="preview-container text-[12px] leading-tight">
        {/* Header */}
        <div className="text-center mb-4">
          <h1 className="font-bold text-[16px] leading-tight uppercase mb-1">{settings.restaurant_name}</h1>
          {settings.address && <p className="text-[10px] mt-1 whitespace-pre-wrap">{settings.address}</p>}
          {settings.gst_number && <p className="text-[10px] mt-1">GST: {settings.gst_number}</p>}
          <p className="text-[10px] mt-2 border-b border-dashed border-black pb-2">
            TAX INVOICE
          </p>
        </div>

        {/* Order Details */}
        <div className="mb-2 text-[10px]">
          <div className="flex justify-between">
            <span>Date:</span>
            <span>{new Date(order.created_at).toLocaleDateString()}</span>
          </div>
          <div className="flex justify-between">
            <span>Time:</span>
            <span>{new Date(order.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
          </div>
          <div className="flex justify-between mt-1">
            <span>Table:</span>
            <span className="font-bold">{order.table_number || 'Takeaway'}</span>
          </div>
          <div className="flex justify-between">
            <span>Customer:</span>
            <span>{order.customer_name || 'Guest'}</span>
          </div>
        </div>

        {/* Order ID */}
        <p className="text-[10px] mb-2 text-center border-t border-dashed border-black pt-1">
          Order: {order.id.split('-')[0].toUpperCase()}
        </p>

        {/* Items Table */}
        <div className="border-t border-b border-dashed border-black py-2 mb-2">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-dashed border-black">
                <th className="py-1 w-[50%] font-normal">Item</th>
                <th className="py-1 text-center font-normal">Qty</th>
                <th className="py-1 text-right font-normal">Amt</th>
              </tr>
            </thead>
            <tbody>
              {order.order_items.map((item: any, idx: number) => (
                <tr key={idx}>
                  <td className="py-1 pr-1 break-words">{item.menus.name}</td>
                  <td className="py-1 text-center">{item.quantity}</td>
                  <td className="py-1 text-right">{(item.quantity * item.price_at_time).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-between font-bold text-[14px] mb-4">
          <span>TOTAL:</span>
          <span>Rs. {order.total_amount.toFixed(2)}</span>
        </div>

        {/* UPI QR Code */}
        {settings.upi_id && order.total_amount > 0 && (
          <div className="flex flex-col items-center border-t border-dashed border-black pt-4 mb-4">
            <p className="text-[10px] font-bold mb-2">Scan & Pay via UPI</p>
            <div className="bg-white p-1 border-2 border-black rounded">
              <QRCode value={upiUrl} size={100} level="L" />
            </div>
            <p className="text-[10px] mt-1 text-center font-mono">{settings.upi_id}</p>
          </div>
        )}

        {/* Footer */}
        <div className="text-center text-[10px] border-t border-black pt-2 border-dashed">
          <p className="font-bold mb-1">{settings.thank_you_message}</p>
          <p className="mt-2 text-[8px] text-gray-500">Powered by Yummy Express</p>
        </div>
      </div>
    </div>
  );
}
