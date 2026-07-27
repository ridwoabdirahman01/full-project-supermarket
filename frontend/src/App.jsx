import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import AdminRoute from './routes/AdminRoute';
import Layout from './components/layout/Layout';

// Pages
import LoginPage from './pages/auth/LoginPage';
import DashboardPage from './pages/dashboard/DashboardPage';

// Product Pages
import ProductsPage from './pages/products/ProductsPage';
import AddProductPage from './pages/products/AddProductPage';
import EditProductPage from './pages/products/EditProductPage';

// Category Pages
import CategoriesPage from './pages/categories/CategoriesPage';
import AddCategoryPage from './pages/categories/AddCategoryPage';
import EditCategoryPage from './pages/categories/EditCategoryPage';

// Supplier Pages
import SuppliersPage from './pages/suppliers/SuppliersPage';
import AddSupplierPage from './pages/suppliers/AddSupplierPage';
import EditSupplierPage from './pages/suppliers/EditSupplierPage';

// Sales Pages
import SalesPage from './pages/sales/SalesPage';
import SalesHistoryPage from './pages/sales/SalesHistoryPage';

// 404 Page
import NotFoundPage from './pages/NotFoundPage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Route */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected Routes (Require Authentication) */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />

              {/* Products Routes */}
              <Route path="/products" element={<ProductsPage />} />

              {/* Categories Routes */}
              <Route path="/categories" element={<CategoriesPage />} />

              {/* Suppliers Routes */}
              <Route path="/suppliers" element={<SuppliersPage />} />

              {/* Sales Routes (Accessible to all authenticated users) */}
              <Route path="/sales" element={<SalesPage />} />
              <Route path="/sales/history" element={<SalesHistoryPage />} />

              {/* Admin-Only Routes */}
              <Route element={<AdminRoute />}>
                <Route path="/products/add" element={<AddProductPage />} />
                <Route path="/products/edit/:id" element={<EditProductPage />} />

                <Route path="/categories/add" element={<AddCategoryPage />} />
                <Route path="/categories/edit/:id" element={<EditCategoryPage />} />

                <Route path="/suppliers/add" element={<AddSupplierPage />} />
                <Route path="/suppliers/edit/:id" element={<EditSupplierPage />} />
              </Route>
            </Route>
          </Route>

          {/* Catch All 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
