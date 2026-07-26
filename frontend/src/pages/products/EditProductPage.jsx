import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { productsApi, categoriesApi, suppliersApi } from '../../services/api';
import FormInput from '../../components/forms/FormInput';
import FormSelect from '../../components/forms/FormSelect';
import FormTextarea from '../../components/forms/FormTextarea';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorState from '../../components/ui/ErrorState';
import { ArrowLeft, Edit } from 'lucide-react';
import toast from 'react-hot-toast';

const EditProductPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState({});

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm();

  const loadData = async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const [prodRes, catRes, supRes] = await Promise.all([
        productsApi.getById(id),
        categoriesApi.getAll(),
        suppliersApi.getAll(),
      ]);

      const p = prodRes.data;
      setCategories(catRes.data || []);
      setSuppliers(supRes.data || []);

      reset({
        name: p.name || '',
        barcode: p.barcode || '',
        description: p.description || '',
        price: p.price ?? '',
        quantity: p.quantity ?? '',
        minimumStock: p.minimumStock ?? 5,
        categoryId: p.categoryId ? p.categoryId.toString() : '',
        supplierId: p.supplierId ? p.supplierId.toString() : '',
      });
    } catch (err) {
      const msg = err.response?.data?.message || 'Product not found or failed to load data.';
      setFetchError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setServerErrors({});
    try {
      const payload = {
        name: data.name.trim(),
        barcode: data.barcode.trim(),
        description: data.description ? data.description.trim() : null,
        price: parseFloat(data.price),
        quantity: parseInt(data.quantity, 10),
        minimumStock: data.minimumStock ? parseInt(data.minimumStock, 10) : 0,
        categoryId: parseInt(data.categoryId, 10),
        supplierId: parseInt(data.supplierId, 10),
      };

      await productsApi.update(id, payload);
      toast.success('Product updated successfully!');
      navigate('/products');
    } catch (err) {
      if (err.response?.data?.fieldErrors) {
        const fields = err.response.data.fieldErrors;
        setServerErrors(fields);
        Object.keys(fields).forEach((field) => {
          setError(field, { type: 'server', message: fields[field] });
        });
      } else {
        const msg = err.response?.data?.message || 'Failed to update product.';
        toast.error(msg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner message="Loading product details..." />;
  }

  if (fetchError) {
    return <ErrorState message={fetchError} onRetry={loadData} />;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center space-x-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/products')}
          icon={ArrowLeft}
        >
          Back to Products
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Edit className="w-6 h-6 text-brand-600" />
            Edit Product #{id}
          </h1>
          <p className="text-slate-500 text-sm">
            Modify product information, pricing, or stock level
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="Product Name"
              name="name"
              required
              error={errors.name?.message || serverErrors.name}
              {...register('name', { required: 'Product name is required' })}
            />

            <FormInput
              label="Barcode / SKU"
              name="barcode"
              required
              error={errors.barcode?.message || serverErrors.barcode}
              {...register('barcode', { required: 'Barcode is required' })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormInput
              label="Price ($)"
              name="price"
              type="number"
              step="0.01"
              required
              error={errors.price?.message || serverErrors.price}
              {...register('price', {
                required: 'Price is required',
                min: { value: 0.01, message: 'Price must be > 0' },
              })}
            />

            <FormInput
              label="Stock Quantity"
              name="quantity"
              type="number"
              required
              error={errors.quantity?.message || serverErrors.quantity}
              {...register('quantity', {
                required: 'Stock quantity is required',
                min: { value: 0, message: 'Quantity cannot be negative' },
              })}
            />

            <FormInput
              label="Minimum Stock Alert Level"
              name="minimumStock"
              type="number"
              error={errors.minimumStock?.message || serverErrors.minimumStock}
              {...register('minimumStock', {
                min: { value: 0, message: 'Min stock cannot be negative' },
              })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormSelect
              label="Category"
              name="categoryId"
              options={categories}
              valueKey="id"
              labelKey="name"
              placeholder="-- Select Category --"
              required
              error={errors.categoryId?.message || serverErrors.categoryId}
              {...register('categoryId', { required: 'Category is required' })}
            />

            <FormSelect
              label="Supplier"
              name="supplierId"
              options={suppliers}
              valueKey="id"
              labelKey="name"
              placeholder="-- Select Supplier --"
              required
              error={errors.supplierId?.message || serverErrors.supplierId}
              {...register('supplierId', { required: 'Supplier is required' })}
            />
          </div>

          <FormTextarea
            label="Description (Optional)"
            name="description"
            rows={3}
            error={errors.description?.message || serverErrors.description}
            {...register('description')}
          />

          <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/products')}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Update Product
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProductPage;
