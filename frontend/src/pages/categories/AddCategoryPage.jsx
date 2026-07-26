import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { categoriesApi } from '../../services/api';
import FormInput from '../../components/forms/FormInput';
import FormTextarea from '../../components/forms/FormTextarea';
import Button from '../../components/ui/Button';
import { ArrowLeft, FolderPlus } from 'lucide-react';
import toast from 'react-hot-toast';

const AddCategoryPage = () => {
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
      description: '',
    },
  });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setServerErrors({});
    try {
      const payload = {
        name: data.name.trim(),
        description: data.description ? data.description.trim() : null,
      };

      await categoriesApi.create(payload);
      toast.success('Category created successfully!');
      navigate('/categories');
    } catch (err) {
      if (err.response?.data?.fieldErrors) {
        const fields = err.response.data.fieldErrors;
        setServerErrors(fields);
        Object.keys(fields).forEach((field) => {
          setError(field, { type: 'server', message: fields[field] });
        });
      } else {
        const msg = err.response?.data?.message || 'Failed to create category.';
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
          onClick={() => navigate('/categories')}
          icon={ArrowLeft}
        >
          Back to Categories
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FolderPlus className="w-6 h-6 text-brand-600" />
            Add New Category
          </h1>
          <p className="text-slate-500 text-sm">
            Create a new category classification for supermarket items
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormInput
            label="Category Name"
            name="name"
            placeholder="e.g. Dairy & Eggs"
            required
            error={errors.name?.message || serverErrors.name}
            {...register('name', { required: 'Category name is required' })}
          />

          <FormTextarea
            label="Description (Optional)"
            name="description"
            rows={4}
            placeholder="Describe the type of products in this category..."
            error={errors.description?.message || serverErrors.description}
            {...register('description')}
          />

          <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/categories')}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Save Category
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCategoryPage;
