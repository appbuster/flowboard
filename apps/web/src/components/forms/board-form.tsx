```tsx
import React from 'react';
import { useForm } from 'react-hook-form';

interface Workspace {
  id: string;
  name: string;
}

interface BoardFormData {
  id: string;
  title: string;
  description?: string;
  backgroundColor?: string;
  isTemplate: boolean;
  workspaceId: string;
  createdAt: string;
}

interface BoardFormProps {
  initialData?: Partial<BoardFormData>;
  workspaces: Workspace[];
  onSubmit: (data: BoardFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export const BoardForm: React.FC<BoardFormProps> = ({
  initialData,
  workspaces,
  onSubmit,
  onCancel,
  isLoading = false
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<BoardFormData>({
    defaultValues: {
      id: initialData?.id || '',
      title: initialData?.title || '',
      description: initialData?.description || '',
      backgroundColor: initialData?.backgroundColor || '#ffffff',
      isTemplate: initialData?.isTemplate || false,
      workspaceId: initialData?.workspaceId || '',
      createdAt: initialData?.createdAt || new Date().toISOString().split('T')[0]
    }
  });

  const handleFormSubmit = async (data: BoardFormData) => {
    try {
      await onSubmit(data);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const isFormLoading = isLoading || isSubmitting;

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <div>
        <label htmlFor="id" className="block text-sm font-medium text-gray-700">
          ID *
        </label>
        <input
          id="id"
          type="text"
          {...register('id', {
            required: 'ID is required',
            minLength: {
              value: 1,
              message: 'ID must not be empty'
            }
          })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          disabled={isFormLoading}
        />
        {errors.id && (
          <p className="mt-1 text-sm text-red-600">{errors.id.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700">
          Title *
        </label>
        <input
          id="title"
          type="text"
          {...register('title', {
            required: 'Title is required',
            minLength: {
              value: 1,
              message: 'Title must not be empty'
            },
            maxLength: {
              value: 255,
              message: 'Title must not exceed 255 characters'
            }
          })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          disabled={isFormLoading}
        />
        {errors.title && (
          <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700">
          Description
        </label>
        <textarea
          id="description"
          rows={3}
          {...register('description', {
            maxLength: {
              value: 1000,
              message: 'Description must not exceed 1000 characters'
            }
          })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          disabled={isFormLoading}
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="backgroundColor" className="block text-sm font-medium text-gray-700">
          Background Color
        </label>
        <input
          id="backgroundColor"
          type="color"
          {...register('backgroundColor')}
          className="mt-1 block w-full h-10 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          disabled={isFormLoading}
        />
        {errors.backgroundColor && (
          <p className="mt-1 text-sm text-red-600">{errors.backgroundColor.message}</p>
        )}
      </div>

      <div>
        <label className="flex items-center">
          <input
            type="checkbox"
            {...register('isTemplate')}
            className="rounded border-gray-300 text-indigo-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            disabled={isFormLoading}
          />
          <span className="ml-2 text-sm font-medium text-gray-700">
            Is Template *
          </span>
        </label>
        {errors.isTemplate && (
          <p className="mt-1 text-sm text-red-600">{errors.isTemplate.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="workspaceId" className="block text-sm font-medium text-gray-700">
          Workspace *
        </label>
        <select
          id="workspaceId"
          {...register('workspaceId', {
            required: 'Workspace is required'
          })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          disabled={isFormLoading}
        >
          <option value="">Select a workspace</option>
          {workspaces.map((workspace) => (
            <option key={workspace.id} value={workspace.id}>
              {workspace.name}
            </option>
          ))}
        </select>
        {errors.workspaceId && (
          <p className="mt-1 text-sm text-red-600">{errors.workspaceId.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="createdAt" className="block text-sm font-medium text-gray-700">
          Created At *
        </label>
        <input
          id="createdAt"
          type="date"
          {...register('createdAt', {
            required: 'Created date is required'
          })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          disabled={isFormLoading}
        />
        {errors.createdAt && (
          <p className="mt-1 text-sm text-red-600">{errors.createdAt.message}</p>
        )}
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          disabled={isFormLoading}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isFormLoading}
        >
          {isFormLoading ? 'Submitting...' : 'Submit'}
        </button>
      </div>
    </form>
  );
};
```