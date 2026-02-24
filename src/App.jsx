import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from 'antd';
import Navbar from './components/common/Navbar';
import Sidebar from './components/common/Sidebar';
import PrivateRoute from './components/common/PrivateRoute';
import ErrorBoundary from './components/common/ErrorBoundary';
import ComingSoon from './components/common/ComingSoon';
import IncomingCall from './components/chat/IncomingCall';

// Auth Components
import Login from './components/auth/Login';
import Register from './components/auth/Register';

// Customer Components
import TailorList from './components/customer/TailorList';
import TailorDetails from './components/customer/TailorDetails';
import BookingForm from './components/customer/BookingForm';
import MyBookings from './components/customer/MyBookings';
import OrderDetails from './components/customer/OrderDetails';
import AddReview from './components/customer/AddReview';

// Tailor Components
import TailorDashboard from './components/tailor/Dashboard';
import ProfileForm from './components/tailor/ProfileForm';
import CustomerProfile from './components/customer/CustomerProfile';
import PortfolioManager from './components/tailor/PortfolioManager';
import AvailabilityCalendar from './components/tailor/AvailabilityCalendar';
import OrderManagement from './components/tailor/OrderManagement';
import TailorOrderDetails from './components/tailor/OrderDetails';

// Chat Component
import ChatPage from './components/chat/ChatPage';

// Auth Components
import ForgotPassword from './components/auth/ForgotPassword';

// Contexts
import { useAuth } from './contexts/AuthContext';
import { ROLES } from './utils/constants';

const { Content } = Layout;

function App() {
  const { isAuthenticated, user, loading } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  if (loading) return null;

  return (
    <Router>
      <ErrorBoundary>
        {isAuthenticated ? (
          <Layout style={{ minHeight: '100vh' }}>
            <Sidebar collapsed={collapsed} />
            <Layout>
              <Navbar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
              <Content style={{ margin: '24px 16px', minHeight: 280, borderRadius: 16 }}>
                <Routes>
                  {/* Common Private Routes */}
                  <Route path="/chat" element={<ChatPage />} />
                  <Route path="/profile" element={
                    user?.role === ROLES.TAILOR
                      ? <ProfileForm />
                      : <CustomerProfile />
                  } />

                  {/* Customer Routes */}
                  <Route path="/customer" element={
                    <PrivateRoute roles={[ROLES.CUSTOMER]}>
                      <TailorList />
                    </PrivateRoute>
                  } />
                  <Route path="/customer/tailors" element={
                    <PrivateRoute roles={[ROLES.CUSTOMER]}>
                      <TailorList />
                    </PrivateRoute>
                  } />
                  <Route path="/customer/tailors/:tailorId" element={
                    <PrivateRoute roles={[ROLES.CUSTOMER]}>
                      <BookingForm />
                    </PrivateRoute>
                  } />
                  <Route path="/customer/tailors/:tailorId/details" element={
                    <PrivateRoute roles={[ROLES.CUSTOMER]}>
                      <TailorDetails />
                    </PrivateRoute>
                  } />
                  <Route path="/customer/bookings" element={
                    <PrivateRoute roles={[ROLES.CUSTOMER]}>
                      <MyBookings />
                    </PrivateRoute>
                  } />
                  <Route path="/customer/bookings/:bookingId" element={
                    <PrivateRoute roles={[ROLES.CUSTOMER]}>
                      <OrderDetails />
                    </PrivateRoute>
                  } />
                  <Route path="/customer/bookings/:bookingId/review" element={
                    <PrivateRoute roles={[ROLES.CUSTOMER]}>
                      <AddReview />
                    </PrivateRoute>
                  } />

                  {/* Tailor Routes */}
                  <Route path="/tailor" element={
                    <PrivateRoute roles={[ROLES.TAILOR]}>
                      <TailorDashboard />
                    </PrivateRoute>
                  } />
                  <Route path="/tailor/orders" element={
                    <PrivateRoute roles={[ROLES.TAILOR]}>
                      <OrderManagement />
                    </PrivateRoute>
                  } />
                  <Route path="/tailor/orders/:bookingId" element={
                    <PrivateRoute roles={[ROLES.TAILOR]}>
                      <TailorOrderDetails />
                    </PrivateRoute>
                  } />
                  <Route path="/tailor/portfolio" element={
                    <PrivateRoute roles={[ROLES.TAILOR]}>
                      <PortfolioManager />
                    </PrivateRoute>
                  } />
                  <Route path="/tailor/calendar" element={
                    <PrivateRoute roles={[ROLES.TAILOR]}>
                      <AvailabilityCalendar />
                    </PrivateRoute>
                  } />

                  {/* Redirects */}
                  <Route path="/" element={
                    user?.role === ROLES.TAILOR ? <Navigate to="/tailor" /> : <Navigate to="/customer" />
                  } />
                  <Route path="*" element={<Navigate to="/" />} />
                </Routes>
              </Content>
            </Layout>
            <IncomingCall />
          </Layout>
        ) : (
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="*" element={<Navigate to="/login" />} />
          </Routes>
        )}
      </ErrorBoundary>
    </Router>
  );
}

export default App;
