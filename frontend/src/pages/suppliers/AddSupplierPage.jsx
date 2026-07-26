import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { suppliersApi } from '../../services/api';
import FormInput from '../../components/forms/FormInput';
import FormTextarea from '../../components/forms/FormTextarea';
import Button from '../../components/ui/Button';
import { ArrowLeft, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';

const AddSupplierPage = () => {
  const navigate = useNavigate();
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
      phone: '',
      email: '',
      address: '',
    },
  });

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

      await suppliersApi.create(payload);
      toast.success('Supplier created successfully!');
      navigate('/suppliers');
    } catch (err) {
      if (err.response?.data?.fieldErrors) {
        const fields = err.response.data.fieldErrors;
        setServerErrors(fields);
        Object.keys(fields).forEach((field) => {
          setError(field, { type: 'server', message: fields[field] });
        });
      } else {
        const msg = err.response?.data?.message || 'Failed to create supplier.';
        toast.error(msg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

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
            <UserPlus className="w-6 h-6 text-brand-600" />
            Add New Supplier
          </h1>
          <p className="text-slate-500 text-sm">
            Register a vendor contact details for inventory supply
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormInput
            label="Supplier Name"
            name="name"
            placeholder="e.g. Fresh Dairy Co."
            required
            error={errors.name?.message || serverErrors.name}
            {...register('name', { required: 'Supplier name is required' })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="Phone Number"
              name="phone"
              placeholder="+1 (555) 019-2834"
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
              placeholder="contact@freshdairy.com"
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
            placeholder="Street, City, State, ZIP..."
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
              Save Supplier
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddSupplierPage;
