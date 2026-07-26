import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { suppliersApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DataTable from '../../components/tables/DataTable';
import SearchBar from '../../components/common/SearchBar';
import Button from '../../components/ui/Button';
import ConfirmModal from '../../components/ui/ConfirmModal';
import ErrorState from '../../components/ui/ErrorState';
import { Plus, Edit, Trash2, Users, Phone, Mail, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';

const SuppliersPage = () => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  const [suppliers, setSuppliers] = useState([]);
  const [filteredSuppliers, setFilteredSuppliers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchKeyword, setSearchKeyword] = useState('');

  const [deleteId, setDeleteId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchSuppliers = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await suppliersApi.getAll();
      setSuppliers(res.data || []);
      setFilteredSuppliers(res.data || []);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to load suppliers';
      setError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  useEffect(() => {
    if (!searchKeyword.trim()) {
      setFilteredSuppliers(suppliers);
    } else {
      const term = searchKeyword.toLowerCase();
      setFilteredSuppliers(
        suppliers.filter(
          (s) =>
            s.name?.toLowerCase().includes(term) ||
            s.email?.toLowerCase().includes(term) ||
            s.phone?.toLowerCase().includes(term) ||
            s.address?.toLowerCase().includes(term)
        )
      );
    }
  }, [searchKeyword, suppliers]);

  const handleDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      await suppliersApi.delete(deleteId);
      toast.success('Supplier deleted successfully');
      setDeleteId(null);
      fetchSuppliers();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to delete supplier';
      toast.error(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  const columns = [
    {
      header: 'Supplier Name',
      accessor: 'name',
      cell: (item) => <span className="font-semibold text-slate-900">{item.name}</span>,
    },
    {
      header: 'Phone',
      accessor: 'phone',
      cell: (item) => (
        <div className="flex items-center space-x-1.5 text-slate-700">
          <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>{item.phone}</span>
        </div>
      ),
    },
    {
      header: 'Email',
      accessor: 'email',
      cell: (item) => (
        <div className="flex items-center space-x-1.5 text-slate-700">
          <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <a href={`mailto:${item.email}`} className="hover:text-brand-600 underline-offset-2 hover:underline">
            {item.email}
          </a>
        </div>
      ),
    },
    {
      header: 'Address',
      accessor: 'address',
      cell: (item) => (
        <div className="flex items-center space-x-1.5 text-slate-600 max-w-xs">
          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="truncate">{item.address || '—'}</span>
        </div>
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
                  onClick={() => navigate(`/suppliers/edit/${item.id}`)}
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
            <Users className="w-6 h-6 text-brand-600" />
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Suppliers</h1>
          </div>
          <p className="text-slate-500 text-sm mt-0.5">
            Manage vendor contacts, email addresses, and locations
          </p>
        </div>

        {isAdmin && (
          <Button
            variant="primary"
            onClick={() => navigate('/suppliers/add')}
            icon={Plus}
          >
            Add New Supplier
          </Button>
        )}
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <SearchBar
          value={searchKeyword}
          onChange={setSearchKeyword}
          onClear={() => setSearchKeyword('')}
          placeholder="Filter suppliers by name, phone, email, or address..."
        />
      </div>

      {error ? (
        <ErrorState message={error} onRetry={fetchSuppliers} />
      ) : (
        <DataTable
          columns={columns}
          data={filteredSuppliers}
          isLoading={isLoading}
          emptyMessage={
            searchKeyword
              ? `No suppliers match "${searchKeyword}".`
              : 'No suppliers registered in database.'
          }
        />
      )}

      <ConfirmModal
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        isLoading={isDeleting}
        title="Delete Supplier"
        message="Are you sure you want to delete this supplier? Products linked to this supplier might be affected."
      />
    </div>
  );
};

export default SuppliersPage;
