import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AuthDrawerProvider } from './context/AuthDrawerContext';
import { CartProvider } from './context/CartContext';
import AppShell from './components/AppShell';
import Home from './pages/Home';
import CategoryListing from './pages/CategoryListing';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import AuthPage from './pages/AuthPage';
import UserDashboard from './pages/UserDashboard';
import OrderTracking from './pages/OrderTracking';
import AdminDashboard from './pages/AdminDashboard';
import PaymentCallback from './pages/PaymentCallback';
import ResetPassword from './pages/ResetPassword';
import './styles/main.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <AuthDrawerProvider>
          <CartProvider>
            <Routes>
              <Route element={<AppShell />}>
                <Route path="/" element={<Home />} />
                <Route path="/category/:slug" element={<CategoryListing />} />
                <Route path="/products/:slug" element={<ProductDetails />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/login" element={<AuthPage />} />
                <Route path="/dashboard" element={<UserDashboard />} />
                <Route path="/track" element={<OrderTracking />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/payment/callback" element={<PaymentCallback />} />
                <Route path="/reset-password" element={<ResetPassword />} />
              </Route>
            </Routes>
          </CartProvider>
        </AuthDrawerProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
