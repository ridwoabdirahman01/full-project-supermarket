import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { categoriesApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DataTable from '../../components/tables/DataTable';
import SearchBar from '../../components/common/SearchBar';
import Button from '../../components/ui/Button';
import ConfirmModal from '../../components/ui/ConfirmModal';
import ErrorState from '../../components/ui/ErrorState';
import { Plus, Edit, Trash2, FolderKanban } from 'lucide-react';
import toast from 'react-hot-toast';

const CategoriesPage = () => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchKeyword, setSearchKeyword] = useState('');

  const [deleteId, setDeleteId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchCategories = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await categoriesApi.getAll();
      setCategories(res.data || []);
      setFilteredCategories(res.data || []);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to load categories';
      setError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (!searchKeyword.trim()) {
      setFilteredCategories(categories);
    } else {
      const term = searchKeyword.toLowerCase();
      setFilteredCategories(
        categories.filter(
          (c) =>
            c.name?.toLowerCase().includes(term) ||
            c.description?.toLowerCase().includes(term)
        )
      );
    }
  }, [searchKeyword, categories]);

  const handleDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      await categoriesApi.delete(deleteId);
      toast.success('Category deleted successfully');
      setDeleteId(null);
      fetchCategories();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to delete category';
      toast.error(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  const columns = [
    {
      header: 'Category ID',
      accessor: 'id',
      cell: (item) => <span className="font-mono text-xs text-slate-500">#{item.id}</span>,
    },
    {
      header: 'Category Name',
      accessor: 'name',
      cell: (item) => <span className="font-semibold text-slate-900">{item.name}</span>,
    },
    {
      header: 'Description',
      accessor: 'description',
      cell: (item) => (
        <span className="text-slate-600 line-clamp-2 max-w-md">
          {item.description || '—'}
        </span>
      ),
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
                  onClick={() => navigate(`/categories/edit/${item.id}`)}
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <FolderKanban className="w-6 h-6 text-brand-600" />
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Categories</h1>
          </div>
          <p className="text-slate-500 text-sm mt-0.5">
            Organize products into logical groups and departments
          </p>
        </div>

        {isAdmin && (
          <Button
            variant="primary"
            onClick={() => navigate('/categories/add')}
            icon={Plus}
          >
            Add New Category
          </Button>
        )}
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <SearchBar
          value={searchKeyword}
          onChange={setSearchKeyword}
          onClear={() => setSearchKeyword('')}
          placeholder="Filter categories by name or description..."
        />
      </div>

      {error ? (
        <ErrorState message={error} onRetry={fetchCategories} />
      ) : (
        <DataTable
          columns={columns}
          data={filteredCategories}
          isLoading={isLoading}
          emptyMessage={
            searchKeyword
              ? `No categories match "${searchKeyword}".`
              : 'No categories found.'
          }
        />
      )}

      <ConfirmModal
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        isLoading={isDeleting}
        title="Delete Category"
        message="Are you sure you want to delete this category? Products assigned to this category might be affected."
      />
    </div>
  );
};

export default CategoriesPage;
