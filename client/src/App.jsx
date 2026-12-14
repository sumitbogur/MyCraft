import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AuthLangProvider } from './context/AuthLangContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import ArtisanVoiceGuide from './components/ArtisanVoiceGuide';
import Home from './pages/Home';
import Shop from './pages/Shop';
import CraftStories from './pages/CraftStories';
import Product from './pages/Product';
import Artisan from './pages/Artisan';
import About from './pages/About';
import Login from './pages/Login';
import Studio from './pages/Studio';
import Admin from './pages/Admin';
import Verify from './pages/Verify';
import Cart from './pages/Cart';
import Bulk from './pages/Bulk';
import RoleSelection from './pages/auth/RoleSelection';
import ArtisanLogin from './pages/auth/ArtisanLogin';
import ArtisanVerifyOtp from './pages/auth/ArtisanVerifyOtp';
import ArtisanRegister from './pages/auth/ArtisanRegister';
import BuyerLogin from './pages/auth/BuyerLogin';
import BuyerRegister from './pages/auth/BuyerRegister';
import AdminLogin from './pages/auth/AdminLogin';
import AdminRegister from './pages/auth/AdminRegister';
import CompleteProfile from './pages/artisan/CompleteProfile';
import ArtisanDashboard from './pages/artisan/Dashboard';
import BuyerDashboard from './pages/buyer/Dashboard';

function AppShell() {
  const { pathname } = useLocation();
  const isAuthPage = pathname.startsWith('/auth') || pathname === '/login';

  return (
    <div className={`min-h-screen flex flex-col bg-cream text-ink ${!isAuthPage ? 'pb-20 md:pb-0' : ''}`}>
      <ArtisanVoiceGuide />
      {!isAuthPage && <Navbar />}
      <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/shop" element={<Shop />} />
          <Route path="/craft-stories" element={<CraftStories />} />
              <Route path="/product/:id" element={<Product />} />
              <Route path="/artisan/:id" element={<Artisan />} />
              <Route path="/about" element={<About />} />
              <Route path="/verify" element={<Verify />} />
              <Route path="/verify/:code" element={<Verify />} />
              <Route path="/bulk" element={<Bulk />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/login" element={<Navigate to="/auth/admin/login" replace />} />
              <Route path="/auth/role-selection" element={<RoleSelection />} />
              <Route path="/auth/artisan/login" element={<ArtisanLogin />} />
              <Route path="/auth/artisan/verify-otp" element={<ArtisanVerifyOtp />} />
              <Route path="/auth/artisan/register" element={<ArtisanRegister />} />
              <Route path="/auth/buyer/login" element={<BuyerLogin />} />
              <Route path="/auth/buyer/register" element={<BuyerRegister />} />
              <Route path="/auth/admin/login" element={<AdminLogin />} />
              <Route path="/auth/admin/register" element={<AdminRegister />} />
              <Route
                path="/artisan/complete-profile"
                element={
                  <ProtectedRoute allowedRoles={['artisan']} redirectTo="/auth/artisan/login">
                    <CompleteProfile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/artisan/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['artisan']} redirectTo="/auth/artisan/login">
                    <ArtisanDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/buyer/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['buyer']} redirectTo="/auth/buyer/login">
                    <BuyerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/studio"
                element={
                  <ProtectedRoute allowedRoles={['artisan']} redirectTo="/auth/artisan/login">
                    <Studio />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <Admin />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          {!isAuthPage && <Footer />}
        </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AuthLangProvider>
        <CartProvider>
          <BrowserRouter>
            <AppShell />
          </BrowserRouter>
        </CartProvider>
      </AuthLangProvider>
    </AuthProvider>
  );
}

export default App;
