```tsx
import React from 'react';
import { useForm, Controller } from 'react-hook-form';

interface WorkspaceFormData {
  id: string;
  name: string;
  description?: string;
  isPublic: boolean;
  ownerId: string;
  createdAt: Date;
}

interface WorkspaceFormProps {
  initialData?: Partial<WorkspaceFormData>;
  onSubmit: (data: WorkspaceFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const WorkspaceForm: React.FC<WorkspaceFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false
}) => {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting }
  } = useForm<WorkspaceFormData>({
    defaultValues: {
      id: initialData?.id || '',
      name: initialData?.name || '',
      description: initialData?.description || '',
      isPublic: initialData?.isPublic || false,
      ownerId: initialData?.ownerId || '',
      createdAt: initialData?.createdAt || new Date()
    }
  });

  const handleFormSubmit = async (data: WorkspaceFormData) => {
    try {
      await onSubmit(data);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const isFormLoading = isLoading || isSubmitting;

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="workspace-form">
      <div className="form-group">
        <label htmlFor="id">ID *</label>
        <input
          id="id"
          type="text"
          {...register('id', {
            required: 'ID is required'
          })}
          disabled={isFormLoading}
        />
        {errors.id && <span className="error">{errors.id.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="name">Name *</label>
        <input
          id="name"
          type="text"
          {...register('name', {
            required: 'Name is required',
            minLength: {
              value: 1,
              message: 'Name must be at least 1 character'
            }
          })}
          disabled={isFormLoading}
        />
        {errors.name && <span className="error">{errors.name.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          rows={4}
          {...register('description')}
          disabled={isFormLoading}
        />
        {errors.description && <span className="error">{errors.description.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="isPublic">
          <Controller
            name="isPublic"
            control={control}
            rules={{ required: 'Public setting is required' }}
            render={({ field }) => (
              <input
                id="isPublic"
                type="checkbox"
                checked={field.value}
                onChange={field.onChange}
                disabled={isFormLoading}
              />
            )}
          />
          Is Public *
        </label>
        {errors.isPublic && <span className="error">{errors.isPublic.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="ownerId">Owner ID *</label>
        <input
          id="ownerId"
          type="text"
          {...register('ownerId', {
            required: 'Owner ID is required'
          })}
          disabled={isFormLoading}
        />
        {errors.ownerId && <span className="error">{errors.ownerId.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="createdAt">Created At *</label>
        <Controller
          name="createdAt"
          control={control}
          rules={{ required: 'Created date is required' }}
          render={({ field }) => (
            <input
              id="createdAt"
              type="datetime-local"
              value={field.value instanceof Date ? field.value.toISOString().slice(0, 16) : ''}
              onChange={(e) => field.onChange(new Date(e.target.value))}
              disabled={isFormLoading}
            />
          )}
        />
        {errors.createdAt && <span className="error">{errors.createdAt.message}</span>}
      </div>

      <div className="form-actions">
        <button
          type="button"
          onClick={onCancel}
          disabled={isFormLoading}
          className="btn-cancel"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isFormLoading}
          className="btn-submit"
        >
          {isFormLoading ? 'Submitting...' : 'Submit'}
        </button>
      </div>
    </form>
  );
};

export default WorkspaceForm;
```