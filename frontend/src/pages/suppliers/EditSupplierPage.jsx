import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { suppliersApi } from '../../services/api';
import FormInput from '../../components/forms/FormInput';
import FormTextarea from '../../components/forms/FormTextarea';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorState from '../../components/ui/ErrorState';
import { ArrowLeft, Edit } from 'lucide-react';
import toast from 'react-hot-toast';

const EditSupplierPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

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

  const loadSupplier = async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const res = await suppliersApi.getById(id);
      const supplier = res.data;
      reset({
        name: supplier.name || '',
        phone: supplier.phone || '',
        email: supplier.email || '',
        address: supplier.address || '',
      });
    } catch (err) {
      const msg = err.response?.data?.message || 'Supplier not found or failed to load.';
      setFetchError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSupplier();
  }, [id]);

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setServerErrors({});
    try {
      const payload = {
        name: data.name.trim(),
        phone: data.phone.trim(),
        email: data.email.trim(),
        address: data.address ? data.address.trim() : null,
      };

      await suppliersApi.update(id, payload);
      toast.success('Supplier updated successfully!');
      navigate('/suppliers');
    } catch (err) {
      if (err.response?.data?.fieldErrors) {
        const fields = err.response.data.fieldErrors;
        setServerErrors(fields);
        Object.keys(fields).forEach((field) => {
          setError(field, { type: 'server', message: fields[field] });
        });
      } else {
        const msg = err.response?.data?.message || 'Failed to update supplier.';
        toast.error(msg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner message="Loading supplier details..." />;
  }

  if (fetchError) {
    return <ErrorState message={fetchError} onRetry={loadSupplier} />;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center space-x-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/suppliers')}
          icon={ArrowLeft}
        >
          Back to Suppliers
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Edit className="w-6 h-6 text-brand-600" />
            Edit Supplier #{id}
          </h1>
          <p className="text-slate-500 text-sm">
            Modify supplier contact, email, or address information
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormInput
            label="Supplier Name"
            name="name"
            required
            error={errors.name?.message || serverErrors.name}
            {...register('name', { required: 'Supplier name is required' })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="Phone Number"
              name="phone"
              required
              error={errors.phone?.message || serverErrors.phone}
              {...register('phone', {
                required: 'Phone number is required',
                pattern: {
                  value: /^[0-9+\-\s()]*$/,
                  message: 'Invalid phone number format',
                },
              })}
            />

            <FormInput
              label="Email Address"
              name="email"
              type="email"
              required
              error={errors.email?.message || serverErrors.email}
              {...register('email', {
                required: 'Email address is required',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Invalid email format',
                },
              })}
            />
          </div>

          <FormTextarea
            label="Physical Address (Optional)"
            name="address"
            rows={3}
            error={errors.address?.message || serverErrors.address}
            {...register('address')}
          />

          <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/suppliers')}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Update Supplier
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditSupplierPage;
