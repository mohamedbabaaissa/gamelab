import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useCart } from './context/CartContext';
import { GuestOnly, RequireAuth, RequireStaff, RequirePermission, AdminHome } from './auth/RouteGuards';
import Header        from './components/Header';
import Footer        from './components/Footer';
import Home          from './pages/home/Home';
import Shop          from './pages/shop/Shop';
import Category      from './pages/category/Category';
import ProductDetail from './pages/productdetail/ProductDetail';
import CartPage      from './pages/cart/Cart';
import Checkout      from './pages/checkout/Checkout';
import NotFound      from './pages/notfound/NotFound';
import Login         from './pages/Login';
import Register      from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword  from './pages/ResetPassword';
import Contact       from './pages/Contact';
import Info          from './pages/Info';
import Support       from './pages/support/Support';
import Account       from './pages/account/Account';
import AdminLayout        from './admin/AdminLayout';
import AdminDashboard     from './admin/AdminDashboard';
import AdminProducts      from './admin/AdminProducts';
import AdminAddProduct    from './admin/AdminAddProduct';
import AdminOrders        from './admin/AdminOrders';
import AdminCustomers     from './admin/AdminCustomers';
import AdminCategories    from './admin/AdminCategories';
import AdminInventory     from './admin/AdminInventory';
import AdminReviews       from './admin/AdminReviews';
import AdminSettings      from './admin/AdminSettings';
import AdminPacks         from './admin/AdminPacks';
import AdminEmployees     from './admin/AdminEmployees';
import AdminRoles         from './admin/AdminRoles';
import AdminPermissions   from './admin/AdminPermissions';
import AdminActivityLogs  from './admin/AdminActivityLogs';
import { I18nProvider } from './i18n/I18nContext';
import { ThemeProvider } from './theme/ThemeContext';
import './App.css';

/* Scroll to the top whenever the page changes */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

/* Customer storefront shell: Header + page + Footer */
function CustomerLayout() {
  const { totalItems } = useCart();
  return (
    <>
      <Header cartCount={totalItems} />
      <Outlet />
      <Footer />
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <I18nProvider>
      <ThemeProvider>
      <ScrollToTop />
      <Routes>
        {/* Admin area — its own layout, never uses the storefront Header/Footer */}
        {/* Only admins and employees get in; each page then checks its own permission. */}
        <Route path="/admin" element={<RequireStaff><AdminLayout /></RequireStaff>}>
          <Route index                element={<AdminHome><AdminDashboard /></AdminHome>} />
          <Route path="products"      element={<RequirePermission permission="products.view"><AdminProducts /></RequirePermission>} />
          <Route path="products/add"  element={<RequirePermission anyOf={['products.create', 'products.edit']}><AdminAddProduct /></RequirePermission>} />
          <Route path="orders"        element={<RequirePermission permission="orders.view"><AdminOrders /></RequirePermission>} />
          <Route path="customers"     element={<RequirePermission permission="customers.view"><AdminCustomers /></RequirePermission>} />
          <Route path="categories"    element={<RequirePermission permission="categories.view"><AdminCategories /></RequirePermission>} />
          <Route path="packs"         element={<RequirePermission permission="packs.view"><AdminPacks /></RequirePermission>} />
          <Route path="inventory"     element={<RequirePermission permission="inventory.view"><AdminInventory /></RequirePermission>} />
          <Route path="reviews"       element={<RequirePermission permission="reviews.view"><AdminReviews /></RequirePermission>} />
          <Route path="employees"     element={<RequirePermission adminOnly><AdminEmployees /></RequirePermission>} />
          <Route path="roles"         element={<RequirePermission adminOnly><AdminRoles /></RequirePermission>} />
          <Route path="permissions"   element={<RequirePermission adminOnly><AdminPermissions /></RequirePermission>} />
          <Route path="logs"          element={<RequirePermission permission="logs.view"><AdminActivityLogs /></RequirePermission>} />
          <Route path="settings"      element={<RequirePermission permission="settings.view"><AdminSettings /></RequirePermission>} />
          <Route path="*"             element={<Navigate to="/admin" replace />} />
        </Route>

        {/* Customer storefront */}
        <Route element={<CustomerLayout />}>
          <Route path="/"                element={<Home />} />
          <Route path="/shop"            element={<Shop />} />
          <Route path="/category/:slug"  element={<Category />} />
          <Route path="/product/:id"     element={<ProductDetail />} />
          <Route path="/cart"            element={<CartPage />} />
          <Route path="/checkout"        element={<Checkout />} />
          <Route path="/login"           element={<GuestOnly><Login /></GuestOnly>} />
          <Route path="/register"        element={<GuestOnly><Register /></GuestOnly>} />
          <Route path="/forgot-password" element={<GuestOnly><ForgotPassword /></GuestOnly>} />
          <Route path="/reset-password"  element={<ResetPassword />} />
          <Route path="/account"         element={<RequireAuth><Account /></RequireAuth>} />
          <Route path="/contact"         element={<Contact />} />
          <Route path="/support"         element={<Support />} />
          <Route path="/shipping"        element={<Info topic="shipping" />} />
          <Route path="/returns"         element={<Info topic="returns" />} />
          <Route path="/faq"             element={<Info topic="faq" />} />
          <Route path="/privacy"         element={<Info topic="privacy" />} />
          <Route path="/terms"           element={<Info topic="terms" />} />
          <Route path="*"                element={<NotFound />} />
        </Route>
      </Routes>
      </ThemeProvider>
      </I18nProvider>
    </BrowserRouter>
  );
}

export default App;
