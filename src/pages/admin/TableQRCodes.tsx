import { useState } from 'react';
import QRCode from 'react-qr-code';
import { QrCode, Printer } from 'lucide-react';

export default function TableQRCodes() {
  const [numTables, setNumTables] = useState(10);
  const [qrList, setQrList] = useState<number[]>([]);

  const generateQRs = () => {
    if (numTables < 1 || numTables > 100) return alert('Enter a number between 1 and 100');
    setQrList(Array.from({ length: numTables }, (_, i) => i + 1));
  };

  // Always point QR code to the Customer App URL
  const baseUrl = import.meta.env.VITE_CUSTOMER_APP_URL || 'https://yummy-express-pi.vercel.app';

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-6xl mx-auto pb-10">
      <style>
        {`
          @media print {
            body * {
              visibility: hidden;
            }
            #print-area, #print-area * {
              visibility: visible;
            }
            #print-area {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
            }
            .no-print {
              display: none !important;
            }
          }
        `}
      </style>
      
      <div className="flex justify-between items-center mb-8 no-print">
        <div>
          <h1 className="text-3xl font-poppins font-bold text-brand-black flex items-center gap-2">
            <QrCode className="text-brand-gold" />
            Table QR Codes
          </h1>
          <p className="text-gray-500 mt-1">Generate and print QR codes for your tables</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-card shadow-sm border border-gray-100 mb-8 no-print flex flex-col sm:flex-row gap-4 items-start sm:items-end">
        <div className="flex-1 max-w-xs">
          <label className="block text-sm font-medium text-gray-700 mb-1">Number of Tables</label>
          <input
            type="number"
            min="1"
            max="100"
            value={numTables}
            onChange={(e) => setNumTables(parseInt(e.target.value) || 0)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-gold"
          />
        </div>
        <button
          onClick={generateQRs}
          className="bg-brand-black hover:bg-gray-900 text-brand-gold font-poppins font-bold py-2 px-6 rounded-btn transition-colors"
        >
          Generate QRs
        </button>
        {qrList.length > 0 && (
          <button
            onClick={handlePrint}
            className="bg-brand-gold hover:bg-brand-orange text-brand-black font-poppins font-bold py-2 px-6 rounded-btn transition-colors flex items-center justify-center gap-2 w-full sm:w-auto sm:ml-auto"
          >
            <Printer size={18} />
            Print All QRs
          </button>
        )}
      </div>

      {qrList.length > 0 && (
        <div id="print-area" className="bg-white p-4 sm:p-8 rounded-card shadow-sm border border-gray-100">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8">
            {qrList.map((tableNum) => (
              <div key={tableNum} className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-300 rounded-xl">
                <h3 className="font-poppins font-bold text-2xl text-brand-black mb-1">Yummy Express</h3>
                <p className="text-gray-500 text-sm font-semibold mb-4">Scan to Order</p>
                
                <div className="bg-white p-2 border-4 border-brand-black rounded-lg mb-4">
                  <QRCode
                    value={`${baseUrl}/?table=${tableNum}`}
                    size={150}
                    level="H"
                  />
                </div>
                
                <div className="bg-brand-black text-brand-gold px-6 py-2 rounded-full font-bold text-xl">
                  TABLE {tableNum}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
