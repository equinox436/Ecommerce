/**
 * Application route definitions — single source of truth.
 * All route paths and their page components are declared here.
 */
import { Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';

import ProtectedRoute from '../components/common/ProtectedRoute';
import AdminRoute from '../components/common/AdminRoute';
import ScrollToTop from '../components/common/ScrollToTop';
import AdminLayout from '../components/admin/AdminLayout';
import { useAuthStore } from '../store/auth.store';
import { useCartStore } from '../store/cart.store';

// Feature pages
import HomePage        from '../pages/Home/HomePage';
import ProductsPage    from '../features/products/pages/ProductsPage';
import ProductDetailPage from '../features/products/pages/ProductDetailPage';
import DealsPage       from '../features/deals/pages/DealsPage';
import NewArrivalsPage from '../features/new-arrivals/pages/NewArrivalsPage';
import CategoriesPage  from '../features/categories/pages/CategoriesPage';
import LoginPage, { AuthCallbackPage } from '../features/auth/pages/LoginPage';
import CartPage        from '../features/cart/pages/CartPage';
import CheckoutPage    from '../features/checkout/pages/CheckoutPage';
import OrdersPage      from '../features/orders/pages/OrdersPage';
import ChatPage        from '../features/chatbot/pages/ChatPage';

// Admin pages
import AdminDashboard  from '../pages/admin/Dashboard';
import AdminProducts   from '../pages/admin/ProductsPage';
import AdminOrders     from '../pages/admin/OrdersPage';
import CreateProduct   from '../pages/admin/CreateProduct';
import EditProduct     from '../pages/admin/EditProduct';

export default function AppRoutes() {
  const { fetchUser, user } = useAuthStore();
  const { fetchCart } = useCartStore();

  useEffect(() => { fetchUser(); }, [fetchUser]);
  useEffect(() => { if (user) fetchCart(); }, [user, fetchCart]);

  return (
    <Routes>
      <Route path="/" element={
        <>
          <ScrollToTop />
          <HomePage />
        </>
      } />
      <Route path="/products" element={
        <>
          <ScrollToTop />
          <ProductsPage />
        </>
      } />
      <Route path="/deals" element={
        <>
          <ScrollToTop />
          <DealsPage />
        </>
      } />
      <Route path="/new-arrivals" element={
        <>
          <ScrollToTop />
          <NewArrivalsPage />
        </>
      } />
      <Route path="/categories" element={
        <>
          <ScrollToTop />
          <CategoriesPage />
        </>
      } />
      <Route path="/products/:id" element={
        <>
          <ScrollToTop />
          <ProductDetailPage />
        </>
      } />
      <Route path="/login" element={
        <>
          <ScrollToTop />
          <LoginPage />
        </>
      } />
      <Route path="/auth/callback" element={
        <>
          <ScrollToTop />
          <AuthCallbackPage />
        </>
      } />

      {/* Protected customer routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/cart" element={
          <>
            <ScrollToTop />
            <CartPage />
          </>
        } />
        <Route path="/checkout" element={
          <>
            <ScrollToTop />
            <CheckoutPage />
          </>
        } />
        <Route path="/orders" element={
          <>
            <ScrollToTop />
            <OrdersPage />
          </>
        } />
        <Route path="/chat" element={
          <>
            <ScrollToTop />
            <ChatPage />
          </>
        } />
      </Route>

      {/* Admin routes */}
      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="products/new" element={<CreateProduct />} />
          <Route path="products/:id/edit" element={<EditProduct />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="categories" element={
            <div className="text-center py-12 text-gray-500">Categories management coming soon</div>
          } />
          <Route path="inventory" element={
            <div className="text-center py-12 text-gray-500">Inventory management coming soon</div>
          } />
          <Route path="users" element={
            <div className="text-center py-12 text-gray-500">Users management coming soon</div>
          } />
        </Route>
      </Route>
    </Routes>
  );
}
