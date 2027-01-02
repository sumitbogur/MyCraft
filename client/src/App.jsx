import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AuthProvider } from './context/AuthContext';
import { AuthLangProvider } from './context/AuthLangContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import ArtisanVoiceGuide from './components/ArtisanVoiceGuide';
import SmoothScroll from './components/SmoothScroll';
import NetworkLoadingIndicator from './components/NetworkLoadingIndicator';
import { LumaSpin } from './components/ui/luma-spin';

// Keep primary landing & shop routes eager; lazy-load secondary/heavy routes
import Home from './pages/Home';
import Shop from './pages/Shop';
import Product from './pages/Product';

const CraftStories = lazy(() => import('./pages/CraftStories'));
const Artisan = lazy(() => import('./pages/Artisan'));
const About = lazy(() => import('./pages/About'));
const Login = lazy(() => import('./pages/Login'));
const Studio = lazy(() => import('./pages/Studio'));
const Admin = lazy(() => import('./pages/Admin'));
const Verify = lazy(() => import('./pages/Verify'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const OrderSuccess = lazy(() => import('./pages/OrderSuccess'));
const Orders = lazy(() => import('./pages/Orders'));
const Bulk = lazy(() => import('./pages/Bulk'));
const RoleSelection = lazy(() => import('./pages/auth/RoleSelection'));
const ArtisanLogin = lazy(() => import('./pages/auth/ArtisanLogin'));
const ArtisanVerifyOtp = lazy(() => import('./pages/auth/ArtisanVerifyOtp'));
const ArtisanRegister = lazy(() => import('./pages/auth/ArtisanRegister'));
const CustomerLogin = lazy(() => import('./pages/auth/CustomerLogin'));
const CustomerRegister = lazy(() => import('./pages/auth/CustomerRegister'));
const AdminLogin = lazy(() => import('./pages/auth/AdminLogin'));
const AdminRegister = lazy(() => import('./pages/auth/AdminRegister'));
const CompleteProfile = lazy(() => import('./pages/artisan/CompleteProfile'));
const ArtisanDashboard = lazy(() => import('./pages/artisan/Dashboard'));
const CustomerDashboard = lazy(() => import('./pages/customer/Dashboard'));

const PAGE_EASE = [0.22, 1, 0.36, 1];

function PageFallback() {
  return (
    <div className="min-h-[55vh] flex flex-col items-center justify-center gap-4 text-sm text-muted">
      <LumaSpin />
      <span>Loading...</span>
    </div>
  );
}

function AppShell() {
  const location = useLocation();
  const { pathname } = location;
  const isAuthPage = pathname.startsWith('/auth') || pathname === '/login';

  return (
    <SmoothScroll>
      <div className={`min-h-[100dvh] flex flex-col bg-cream text-ink ${!isAuthPage ? 'pb-[calc(5.25rem+env(safe-area-inset-bottom))] lg:pb-0' : ''}`}>
        <NetworkLoadingIndicator />
        <ArtisanVoiceGuide />
        {!isAuthPage && <Navbar />}
        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: PAGE_EASE }}
            >
              <Suspense fallback={<PageFallback />}>
                <Routes location={location}>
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
                  <Route path="/checkout" element={<Checkout />} />
                  <Route
                    path="/order-success/:orderId"
                    element={
                      <ProtectedRoute redirectTo="/auth/customer/login">
                        <OrderSuccess />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/account/orders"
                    element={
                      <ProtectedRoute redirectTo="/auth/customer/login">
                        <Orders />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/orders" element={<Navigate to="/account/orders" replace />} />
                  <Route path="/login" element={<Navigate to="/auth/admin/login" replace />} />
                  <Route path="/auth/role-selection" element={<RoleSelection />} />
                  <Route path="/auth/artisan/login" element={<ArtisanLogin />} />
                  <Route path="/auth/artisan/verify-otp" element={<ArtisanVerifyOtp />} />
                  <Route path="/auth/artisan/register" element={<ArtisanRegister />} />
                  <Route path="/auth/customer/login" element={<CustomerLogin />} />
                  <Route path="/auth/customer/register" element={<CustomerRegister />} />
                  <Route path="/auth/buyer/login" element={<Navigate to="/auth/customer/login" replace />} />
                  <Route path="/auth/buyer/register" element={<Navigate to="/auth/customer/register" replace />} />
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
                    path="/customer/dashboard"
                    element={
                      <ProtectedRoute allowedRoles={['customer']} redirectTo="/auth/customer/login">
                        <CustomerDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/buyer/dashboard" element={<Navigate to="/customer/dashboard" replace />} />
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
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </main>
        {!isAuthPage && <Footer />}
      </div>
    </SmoothScroll>
  );
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <AuthLangProvider>
          <CartProvider>
            <BrowserRouter>
              <AppShell />
            </BrowserRouter>
          </CartProvider>
        </AuthLangProvider>
      </AuthProvider>
    </MotionConfig>
  );
}

export default App;
