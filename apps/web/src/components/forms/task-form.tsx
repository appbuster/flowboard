```tsx
import React from 'react';
import { useForm } from 'react-hook-form';

interface TaskFormData {
  id: string;
  title: string;
  description?: string;
  position: number;
  dueDate?: string;
  isCompleted: boolean;
  columnId: string;
  createdAt: string;
}

interface TaskFormProps {
  initialData?: Partial<TaskFormData>;
  onSubmit: (data: TaskFormData) => Promise<void>;
  onCancel: () => void;
  columns?: Array<{ id: string; name: string }>;
}

export const TaskForm: React.FC<TaskFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  columns = []
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset
  } = useForm<TaskFormData>({
    defaultValues: {
      id: initialData?.id || '',
      title: initialData?.title || '',
      description: initialData?.description || '',
      position: initialData?.position || 0,
      dueDate: initialData?.dueDate || '',
      isCompleted: initialData?.isCompleted || false,
      columnId: initialData?.columnId || '',
      createdAt: initialData?.createdAt || new Date().toISOString().split('T')[0]
    }
  });

  const handleFormSubmit = async (data: TaskFormData) => {
    try {
      await onSubmit(data);
      reset();
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <div>
        <label htmlFor="id" className="block text-sm font-medium text-gray-700">
          ID *
        </label>
        <input
          type="text"
          id="id"
          {...register('id', {
            required: 'ID is required'
          })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          disabled={isSubmitting}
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
          type="text"
          id="title"
          {...register('title', {
            required: 'Title is required',
            minLength: {
              value: 1,
              message: 'Title must be at least 1 character'
            }
          })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          disabled={isSubmitting}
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
          rows={4}
          {...register('description')}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          disabled={isSubmitting}
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="position" className="block text-sm font-medium text-gray-700">
          Position *
        </label>
        <input
          type="number"
          id="position"
          {...register('position', {
            required: 'Position is required',
            valueAsNumber: true,
            min: {
              value: 0,
              message: 'Position must be a positive number'
            }
          })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          disabled={isSubmitting}
        />
        {errors.position && (
          <p className="mt-1 text-sm text-red-600">{errors.position.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700">
          Due Date
        </label>
        <input
          type="date"
          id="dueDate"
          {...register('dueDate')}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          disabled={isSubmitting}
        />
        {errors.dueDate && (
          <p className="mt-1 text-sm text-red-600">{errors.dueDate.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="isCompleted" className="flex items-center">
          <input
            type="checkbox"
            id="isCompleted"
            {...register('isCompleted')}
            className="rounded border-gray-300 text-indigo-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            disabled={isSubmitting}
          />
          <span className="ml-2 text-sm font-medium text-gray-700">Completed *</span>
        </label>
        {errors.isCompleted && (
          <p className="mt-1 text-sm text-red-600">{errors.isCompleted.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="columnId" className="block text-sm font-medium text-gray-700">
          Column *
        </label>
        <select
          id="columnId"
          {...register('columnId', {
            required: 'Column is required'
          })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          disabled={isSubmitting}
        >
          <option value="">Select a column</option>
          {columns.map((column) => (
            <option key={column.id} value={column.id}>
              {column.name}
            </option>
          ))}
        </select>
        {errors.columnId && (
          <p className="mt-1 text-sm text-red-600">{errors.columnId.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="createdAt" className="block text-sm font-medium text-gray-700">
          Created At *
        </label>
        <input
          type="date"
          id="createdAt"
          {...register('createdAt', {
            required: 'Created date is required'
          })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          disabled={isSubmitting}
        />
        {errors.createdAt && (
          <p className="mt-1 text-sm text-red-600">{errors.createdAt.message}</p>
        )}
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Submitting...' : 'Submit'}
        </button>
      </div>
    </form>
  );
};
```