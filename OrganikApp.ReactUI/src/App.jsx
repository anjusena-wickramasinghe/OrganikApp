import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './AuthContext';
import './index.css';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Marketplace from './pages/Marketplace';
import FarmerDashboard from './pages/FarmerDashboard';
import Orders from './pages/Orders';
import Bids from './pages/Bids';
import AdminDashboard from './pages/AdminDashboard';
import AdminLogin from './pages/AdminLogin';
import BlockchainVerify from './pages/BlockchainVerify';
import VerifyProduct from './pages/VerifyProduct';
import DeliveryTracking from './pages/DeliveryTracking';
import FarmerDelivery from './pages/FarmerDelivery';
import Payment from './pages/Payment';

function ProtectedRoute({ children, role }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (role && user.role?.toLowerCase() !== role.toLowerCase()) return <Navigate to="/marketplace" />;
  return children;
}

function AppRoutes() {
  const location = useLocation();
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register' || location.pathname === '/admin-login';

  return (
    <>
      {!isAuthPage && <Navbar />}
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<Navigate to="/marketplace" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/marketplace" element={<Marketplace />} />
        <Route path="/farmer" element={<ProtectedRoute role="Farmer"><FarmerDashboard /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
        <Route path="/bids" element={<ProtectedRoute><Bids /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute role="Admin"><AdminDashboard /></ProtectedRoute>} />
        <Route path="/blockchain" element={<BlockchainVerify />} />
        <Route path="/verify/:id" element={<VerifyProduct />} />
        <Route path="/track/:orderId" element={<ProtectedRoute><DeliveryTracking /></ProtectedRoute>} />
        <Route path="/delivery" element={<ProtectedRoute role="Farmer"><FarmerDelivery /></ProtectedRoute>} />
        <Route path="/payment/:orderId" element={<ProtectedRoute><Payment /></ProtectedRoute>} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
