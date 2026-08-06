import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import CustomerHome from './pages/customer/CustomerHome';
import OrderStatus from './pages/customer/OrderStatus';
import CustomerOrders from './pages/customer/CustomerOrders';
import Login from './pages/auth/Login';
import CustomerLogin from './pages/auth/CustomerLogin';
import StaffLogin from './pages/auth/StaffLogin';
import BookTable from './pages/customer/BookTable';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import LiveOrders from './pages/admin/LiveOrders';
import MenuManagement from './pages/admin/MenuManagement';
import PermissionRequests from './pages/admin/PermissionRequests';
import PrintBill from './pages/admin/PrintBill';
import PosTerminal from './pages/admin/PosTerminal';
import KitchenDisplay from './pages/admin/KitchenDisplay';
import Settings from './pages/admin/Settings';
import Inventory from './pages/admin/Inventory';
import EmployeeManagement from './pages/admin/EmployeeManagement';
import RestaurantSettings from './pages/admin/RestaurantSettings';
import TableQRCodes from './pages/admin/TableQRCodes';
import Reports from './pages/admin/Reports';
import ReviewsAdmin from './pages/admin/ReviewsAdmin';

function App() {
  const role = import.meta.env.VITE_APP_ROLE || 'customer';

  // Admin-only App
  if (role === 'admin') {
    return (
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/admin" replace />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="pos" element={<PosTerminal />} />
              <Route path="orders" element={<LiveOrders />} />
              <Route path="menu" element={<MenuManagement />} />
              <Route path="requests" element={<PermissionRequests />} />
              <Route path="staff" element={<EmployeeManagement />} />
              <Route path="qr" element={<TableQRCodes />} />
              <Route path="settings" element={<RestaurantSettings />} />
              <Route path="reports" element={<Reports />} />
              <Route path="reviews" element={<ReviewsAdmin />} />
              <Route path="kitchen" element={<KitchenDisplay />} />
              <Route path="inventory" element={<Inventory />} />
              <Route path="print/:id" element={<PrintBill />} />
            </Route>
          </Route>
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    );
  }

  // Staff-only App
  if (role === 'staff') {
    return (
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/admin/orders" replace />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="orders" replace />} />
              <Route path="orders" element={<LiveOrders />} />
              <Route path="pos" element={<PosTerminal />} />
              <Route path="kitchen" element={<KitchenDisplay />} />
              <Route path="inventory" element={<Inventory />} />
              <Route path="print/:id" element={<PrintBill />} />
            </Route>
          </Route>
          <Route path="/login" element={<StaffLogin />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    );
  }

  // Default / Customer App (Backwards compatible logic)
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CustomerHome />} />
        <Route path="/order/:id" element={<OrderStatus />} />
        <Route path="/my-orders" element={<CustomerOrders />} />
        <Route path="/login" element={<Login />} />
        <Route path="/customer-login" element={<CustomerLogin />} />
        <Route path="/book-table" element={<BookTable />} />
        <Route path="/staff" element={<StaffLogin />} />
        <Route path="/admin/print/:id" element={<PrintBill />} />
        
        <Route element={<ProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="pos" element={<PosTerminal />} />
            <Route path="orders" element={<LiveOrders />} />
            <Route path="menu" element={<MenuManagement />} />
            <Route path="requests" element={<PermissionRequests />} />
            <Route path="staff" element={<EmployeeManagement />} />
            <Route path="qr" element={<TableQRCodes />} />
            <Route path="settings" element={<RestaurantSettings />} />
            <Route path="reports" element={<Reports />} />
            <Route path="reviews" element={<ReviewsAdmin />} />
            <Route path="kitchen" element={<KitchenDisplay />} />
            <Route path="inventory" element={<Inventory />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
