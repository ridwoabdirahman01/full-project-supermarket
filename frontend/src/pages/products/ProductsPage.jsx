import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { productsApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DataTable from '../../components/tables/DataTable';
import SearchBar from '../../components/common/SearchBar';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import ConfirmModal from '../../components/ui/ConfirmModal';
import ErrorState from '../../components/ui/ErrorState';
import { Plus, Edit, Trash2, Package } from 'lucide-react';
import toast from 'react-hot-toast';

const ProductsPage = () => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchKeyword, setSearchKeyword] = useState('');

  // Delete modal state
  const [deleteId, setDeleteId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchProducts = async (keyword = '') => {
    setIsLoading(true);
    setError(null);
    try {
      let res;
      if (keyword.trim()) {
        res = await productsApi.search(keyword);
      } else {
        res = await productsApi.getAll();
      }
      setProducts(res.data || []);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to load products';
      setError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts(searchKeyword);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchKeyword]);

  const handleDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      await productsApi.delete(deleteId);
      toast.success('Product deleted successfully');
      setDeleteId(null);
      fetchProducts(searchKeyword);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to delete product';
      toast.error(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  const columns = [
    {
      header: 'Product Name',
      accessor: 'name',
      cell: (item) => (
        <div>
          <span className="font-semibold text-slate-900 block">{item.name}</span>
          {item.description && (
            <span className="text-xs text-slate-500 line-clamp-1">{item.description}</span>
          )}
        </div>
      ),
    },
    {
      header: 'Barcode',
      accessor: 'barcode',
      cell: (item) => <span className="font-mono text-xs text-slate-600">{item.barcode}</span>,
    },
    {
      header: 'Category',
      accessor: 'categoryName',
      cell: (item) => item.categoryName || '—',
    },
    {
      header: 'Supplier',
      accessor: 'supplierName',
      cell: (item) => item.supplierName || '—',
    },
    {
      header: 'Price',
      accessor: 'price',
      cell: (item) => (
        <span className="font-semibold text-slate-900">
          ${Number(item.price || 0).toFixed(2)}
        </span>
      ),
    },
    {
      header: 'Stock',
      accessor: 'quantity',
      cell: (item) => {
        const isLow = (item.quantity ?? 0) <= (item.minimumStock ?? 5);
        return (
          <div className="flex items-center space-x-2">
            <span className={`font-semibold ${isLow ? 'text-amber-600' : 'text-slate-900'}`}>
              {item.quantity}
            </span>
            {isLow && <Badge variant="warning">Low</Badge>}
          </div>
        );
      },
    },
    ...(isAdmin
      ? [
          {
            header: 'Actions',
            accessor: 'id',
            className: 'text-right',
            cell: (item) => (
              <div className="flex items-center justify-end space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/products/edit/${item.id}`)}
                  icon={Edit}
                >
                  Edit
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setDeleteId(item.id)}
                  icon={Trash2}
                >
                  Delete
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Package className="w-6 h-6 text-brand-600" />
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Products</h1>
          </div>
          <p className="text-slate-500 text-sm mt-0.5">
            Manage inventory items, pricing, and stock levels
          </p>
        </div>

        {isAdmin && (
          <Button
            variant="primary"
            onClick={() => navigate('/products/add')}
            icon={Plus}
          >
            Add New Product
          </Button>
        )}
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <SearchBar
          value={searchKeyword}
          onChange={setSearchKeyword}
          onClear={() => setSearchKeyword('')}
          placeholder="Search products by name or barcode..."
        />
      </div>

      {/* Error state if any */}
      {error ? (
        <ErrorState message={error} onRetry={() => fetchProducts(searchKeyword)} />
      ) : (
        <DataTable
          columns={columns}
          data={products}
          isLoading={isLoading}
          emptyMessage={
            searchKeyword
              ? `No products match "${searchKeyword}".`
              : 'No products registered in the database yet.'
          }
        />
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        isLoading={isDeleting}
        title="Delete Product"
        message="Are you sure you want to delete this product? This action will permanently remove it from the backend database."
      />
    </div>
  );
};

export default ProductsPage;
