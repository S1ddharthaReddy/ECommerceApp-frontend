import { Route, Routes } from 'react-router-dom';
import { AdminLayout } from './components/layout/AdminLayout';
import { Layout } from './components/layout/Layout';
import { AdminCancellationsPage } from './pages/admin/CancellationsPage';
import { CategoriesPage } from './pages/admin/CategoriesPage';
import { CustomersPage } from './pages/admin/CustomersPage';
import { DashboardPage } from './pages/admin/DashboardPage';
import { FeedbackPage } from './pages/admin/FeedbackPage';
import { AdminOrdersPage } from './pages/admin/OrdersPage';
import { PaymentsPage } from './pages/admin/PaymentsPage';
import { AdminProductsPage } from './pages/admin/ProductsPage';
import { RefundsPage } from './pages/admin/RefundsPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { AddressesPage } from './pages/customer/AddressesPage';
import { CancellationsPage } from './pages/customer/CancellationsPage';
import { CartPage } from './pages/customer/CartPage';
import { CheckoutPage } from './pages/customer/CheckoutPage';
import { HomePage } from './pages/customer/HomePage';
import { OrderDetailsPage } from './pages/customer/OrderDetailsPage';
import { OrdersPage } from './pages/customer/OrdersPage';
import { ProductDetailsPage } from './pages/customer/ProductDetailsPage';
import { ProductsPage } from './pages/customer/ProductsPage';
import { ProfilePage } from './pages/customer/ProfilePage';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { RoleBasedRoute } from './routes/RoleBasedRoute';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="products" element={<ProductsPage />} />
          <Route path="products/:id" element={<ProductDetailsPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route element={<RoleBasedRoute role="Customer" />}>
            <Route path="cart" element={<CartPage />} />
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="orders/:id" element={<OrderDetailsPage />} />
            <Route path="addresses" element={<AddressesPage />} />
            <Route path="cancellations" element={<CancellationsPage />} />
          </Route>
        </Route>
        <Route path="*" element={<p className="text-muted">Page not found.</p>} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleBasedRoute role="Admin" />}>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="customers" element={<CustomersPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="payments" element={<PaymentsPage />} />
            <Route path="cancellations" element={<AdminCancellationsPage />} />
            <Route path="refunds" element={<RefundsPage />} />
            <Route path="feedback" element={<FeedbackPage />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}
