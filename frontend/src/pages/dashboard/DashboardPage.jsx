import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { productsApi, categoriesApi, suppliersApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/common/StatCard';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorState from '../../components/ui/ErrorState';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { Package, FolderKanban, Users, AlertTriangle, Plus, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const DashboardPage = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalProducts: 0,
    lowStockCount: 0,
    totalCategories: 0,
    totalSuppliers: 0,
  });
  const [lowStockProducts, setLowStockProducts] = useState([]);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [productsRes, categoriesRes, suppliersRes] = await Promise.all([
        productsApi.getAll(),
        categoriesApi.getAll(),
        suppliersApi.getAll(),
      ]);

      const products = productsRes.data || [];
      const categories = categoriesRes.data || [];
      const suppliers = suppliersRes.data || [];

      // Filter products with quantity <= minimumStock
      const lowStock = products.filter(
        (p) => (p.quantity ?? 0) <= (p.minimumStock ?? 5)
      );

      setStats({
        totalProducts: products.length,
        lowStockCount: lowStock.length,
        totalCategories: categories.length,
        totalSuppliers: suppliers.length,
      });

      setLowStockProducts(lowStock.slice(0, 5));
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to connect to backend server';
      setError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (isLoading) {
    return <LoadingSpinner message="Loading dashboard statistics..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchDashboardData} />;
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-brand-900 via-brand-800 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">
            Welcome back, {user?.email || user?.username || 'User'}! 👋
          </h1>
          <p className="text-brand-100 text-sm max-w-xl">
            {isAdmin
              ? 'You have full administrative privileges to manage inventory, categories, and suppliers.'
              : 'Cashier view mode: You can browse products, categories, and supplier information.'}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            {isAdmin && (
              <Button
                variant="primary"
                onClick={() => navigate('/products/add')}
                icon={Plus}
                className="bg-white text-brand-900 hover:bg-brand-50 focus:ring-white"
              >
                Add New Product
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => navigate('/products')}
              className="border-brand-400/30 text-white hover:bg-brand-800/50"
            >
              View Inventory
            </Button>
          </div>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard
          title="Total Products"
          value={stats.totalProducts}
          icon={Package}
          color="blue"
          description="Active inventory items"
        />
        <StatCard
          title="Low Stock Items"
          value={stats.lowStockCount}
          icon={AlertTriangle}
          color="amber"
          description="Requires reordering"
        />
        <StatCard
          title="Categories"
          value={stats.totalCategories}
          icon={FolderKanban}
          color="purple"
          description="Product classifications"
        />
        <StatCard
          title="Suppliers"
          value={stats.totalSuppliers}
          icon={Users}
          color="emerald"
          description="Registered vendors"
        />
      </div>

      {/* Low Stock Warning Section */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-bold text-slate-900">Low Stock Alert</h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/products')}
            className="text-xs text-brand-600 hover:text-brand-700"
          >
            View All Products
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </div>

        {lowStockProducts.length === 0 ? (
          <p className="text-sm text-slate-500 py-4 text-center">
            All items have healthy inventory stock levels! 🎉
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Barcode</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Current Stock</th>
                  <th className="px-4 py-3">Min. Stock</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {lowStockProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{p.name}</td>
                    <td className="px-4 py-3 text-slate-500 font-mono text-xs">{p.barcode}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      ${Number(p.price).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 font-bold text-amber-600">{p.quantity}</td>
                    <td className="px-4 py-3 text-slate-500">{p.minimumStock ?? '—'}</td>
                    <td className="px-4 py-3">
                      <Badge variant="warning">Low Stock</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
