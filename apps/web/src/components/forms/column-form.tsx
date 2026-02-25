```tsx
import React from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';

interface Column {
  id: string;
  title: string;
  position: number;
  boardId: string;
  createdAt: Date;
}

interface ColumnFormData {
  id: string;
  title: string;
  position: number;
  boardId: string;
  createdAt: string;
}

interface ColumnFormProps {
  initialData?: Partial<Column>;
  onSubmit: (data: ColumnFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const ColumnForm: React.FC<ColumnFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<ColumnFormData>({
    defaultValues: {
      id: initialData?.id || '',
      title: initialData?.title || '',
      position: initialData?.position || 0,
      boardId: initialData?.boardId || '',
      createdAt: initialData?.createdAt ? new Date(initialData.createdAt).toISOString().slice(0, 16) : new Date().toISOString().slice(0, 16)
    }
  });

  const onSubmitHandler: SubmitHandler<ColumnFormData> = async (data) => {
    try {
      await onSubmit(data);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const isFormLoading = isLoading || isSubmitting;

  return (
    <form onSubmit={handleSubmit(onSubmitHandler)} className="space-y-4">
      <div>
        <label htmlFor="id" className="block text-sm font-medium text-gray-700 mb-1">
          ID *
        </label>
        <input
          id="id"
          type="text"
          disabled={isFormLoading}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
          {...register('id', {
            required: 'ID is required',
            minLength: {
              value: 1,
              message: 'ID must not be empty'
            }
          })}
        />
        {errors.id && (
          <p className="mt-1 text-sm text-red-600">{errors.id.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
          Title *
        </label>
        <input
          id="title"
          type="text"
          disabled={isFormLoading}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
          {...register('title', {
            required: 'Title is required',
            minLength: {
              value: 1,
              message: 'Title must not be empty'
            }
          })}
        />
        {errors.title && (
          <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="position" className="block text-sm font-medium text-gray-700 mb-1">
          Position *
        </label>
        <input
          id="position"
          type="number"
          disabled={isFormLoading}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
          {...register('position', {
            required: 'Position is required',
            valueAsNumber: true,
            min: {
              value: 0,
              message: 'Position must be a non-negative number'
            }
          })}
        />
        {errors.position && (
          <p className="mt-1 text-sm text-red-600">{errors.position.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="boardId" className="block text-sm font-medium text-gray-700 mb-1">
          Board ID *
        </label>
        <input
          id="boardId"
          type="text"
          disabled={isFormLoading}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
          {...register('boardId', {
            required: 'Board ID is required',
            minLength: {
              value: 1,
              message: 'Board ID must not be empty'
            }
          })}
        />
        {errors.boardId && (
          <p className="mt-1 text-sm text-red-600">{errors.boardId.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="createdAt" className="block text-sm font-medium text-gray-700 mb-1">
          Created At *
        </label>
        <input
          id="createdAt"
          type="datetime-local"
          disabled={isFormLoading}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
          {...register('createdAt', {
            required: 'Created At is required'
          })}
        />
        {errors.createdAt && (
          <p className="mt-1 text-sm text-red-600">{errors.createdAt.message}</p>
        )}
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isFormLoading}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isFormLoading}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
        >
          {isFormLoading && (
            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          )}
          {isFormLoading ? 'Submitting...' : 'Submit'}
        </button>
      </div>
    </form>
  );
};

export default ColumnForm;
```