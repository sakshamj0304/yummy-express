import { useOutletContext, Navigate } from 'react-router-dom';

export default function AdminDashboard() {
  const { role } = useOutletContext<{ role: string }>();

  if (role !== 'admin') {
    return <Navigate to="/admin/orders" replace />;
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      <header className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-poppins font-semibold text-brand-black">Dashboard Overview</h1>
        <div className="flex items-center gap-4 bg-white px-4 py-2 rounded-full shadow-sm border border-gray-100">
          <span className="text-brand-black font-medium">Status: <span className="text-green-600 font-semibold ml-1">Open</span></span>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-brand-white p-6 rounded-card shadow-soft border-l-4 border-brand-gold hover:shadow-md transition-shadow">
          <h3 className="text-gray-500 font-medium mb-1 text-sm uppercase tracking-wider">Today's Orders</h3>
          <p className="text-3xl font-poppins font-bold text-gray-900">0</p>
        </div>
        <div className="bg-brand-white p-6 rounded-card shadow-soft border-l-4 border-brand-orange hover:shadow-md transition-shadow">
          <h3 className="text-gray-500 font-medium mb-1 text-sm uppercase tracking-wider">Active Tables</h3>
          <p className="text-3xl font-poppins font-bold text-gray-900">0</p>
        </div>
        <div className="bg-brand-white p-6 rounded-card shadow-soft border-l-4 border-brand-black hover:shadow-md transition-shadow">
          <h3 className="text-gray-500 font-medium mb-1 text-sm uppercase tracking-wider">Revenue</h3>
          <p className="text-3xl font-poppins font-bold text-brand-gold">₹0</p>
        </div>
      </div>
      
      {/* Placeholder for future charts */}
      <div className="bg-white p-6 rounded-card shadow-soft mt-4 border border-gray-100 min-h-[300px] flex items-center justify-center text-gray-400">
        <p className="font-inter">Analytics and Charts will appear here in Phase 2</p>
      </div>
    </div>
  )
}
