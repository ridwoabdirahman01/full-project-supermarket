import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { categoriesApi } from '../../services/api';
import FormInput from '../../components/forms/FormInput';
import FormTextarea from '../../components/forms/FormTextarea';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorState from '../../components/ui/ErrorState';
import { ArrowLeft, Edit } from 'lucide-react';
import toast from 'react-hot-toast';

const EditCategoryPage = () => {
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

  const loadCategory = async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const res = await categoriesApi.getById(id);
      const category = res.data;
      reset({
        name: category.name || '',
        description: category.description || '',
      });
    } catch (err) {
      const msg = err.response?.data?.message || 'Category not found or failed to load.';
      setFetchError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCategory();
  }, [id]);

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setServerErrors({});
    try {
      const payload = {
        name: data.name.trim(),
        description: data.description ? data.description.trim() : null,
      };

      await categoriesApi.update(id, payload);
      toast.success('Category updated successfully!');
      navigate('/categories');
    } catch (err) {
      if (err.response?.data?.fieldErrors) {
        const fields = err.response.data.fieldErrors;
        setServerErrors(fields);
        Object.keys(fields).forEach((field) => {
          setError(field, { type: 'server', message: fields[field] });
        });
      } else {
        const msg = err.response?.data?.message || 'Failed to update category.';
        toast.error(msg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner message="Loading category details..." />;
  }

  if (fetchError) {
    return <ErrorState message={fetchError} onRetry={loadCategory} />;
  }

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
            <Edit className="w-6 h-6 text-brand-600" />
            Edit Category #{id}
          </h1>
          <p className="text-slate-500 text-sm">
            Modify category title or description
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormInput
            label="Category Name"
            name="name"
            required
            error={errors.name?.message || serverErrors.name}
            {...register('name', { required: 'Category name is required' })}
          />

          <FormTextarea
            label="Description (Optional)"
            name="description"
            rows={4}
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
              Update Category
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditCategoryPage;
