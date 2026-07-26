import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { productsApi, categoriesApi, suppliersApi } from '../../services/api';
import FormInput from '../../components/forms/FormInput';
import FormSelect from '../../components/forms/FormSelect';
import FormTextarea from '../../components/forms/FormTextarea';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { ArrowLeft, PackagePlus } from 'lucide-react';
import toast from 'react-hot-toast';

const AddProductPage = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [isLoadingDropdowns, setIsLoadingDropdowns] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState({});

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
      barcode: '',
      description: '',
      price: '',
      quantity: '',
      minimumStock: 5,
      categoryId: '',
      supplierId: '',
    },
  });

  useEffect(() => {
    const loadDropdownData = async () => {
      try {
        const [catRes, supRes] = await Promise.all([
          categoriesApi.getAll(),
          suppliersApi.getAll(),
        ]);
        setCategories(catRes.data || []);
        setSuppliers(supRes.data || []);
      } catch (err) {
        toast.error('Failed to load categories or suppliers dropdowns.');
      } finally {
        setIsLoadingDropdowns(false);
      }
    };
    loadDropdownData();
  }, []);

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

      await productsApi.create(payload);
      toast.success('Product created successfully!');
      navigate('/products');
    } catch (err) {
      if (err.response?.data?.fieldErrors) {
        const fields = err.response.data.fieldErrors;
        setServerErrors(fields);
        Object.keys(fields).forEach((field) => {
          setError(field, { type: 'server', message: fields[field] });
        });
      } else {
        const msg = err.response?.data?.message || 'Failed to create product.';
        toast.error(msg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingDropdowns) {
    return <LoadingSpinner message="Loading form options..." />;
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
            <PackagePlus className="w-6 h-6 text-brand-600" />
            Add New Product
          </h1>
          <p className="text-slate-500 text-sm">
            Enter product specifications, category, and supplier information
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="Product Name"
              name="name"
              placeholder="e.g. Organic Whole Milk 1L"
              required
              error={errors.name?.message || serverErrors.name}
              {...register('name', { required: 'Product name is required' })}
            />

            <FormInput
              label="Barcode / SKU"
              name="barcode"
              placeholder="e.g. 890123456789"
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
              placeholder="0.00"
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
              placeholder="0"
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
              placeholder="5"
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
            placeholder="Product details, storage instructions, etc."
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
              Save Product
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProductPage;
