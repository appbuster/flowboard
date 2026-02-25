```tsx
import React from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';

interface CommentFormData {
  id: string;
  content: string;
  taskId: string;
  authorId: string;
  createdAt: string;
}

interface CommentFormProps {
  initialData?: Partial<CommentFormData>;
  onSubmit: (data: CommentFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const CommentForm: React.FC<CommentFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<CommentFormData>({
    defaultValues: {
      id: initialData?.id || '',
      content: initialData?.content || '',
      taskId: initialData?.taskId || '',
      authorId: initialData?.authorId || '',
      createdAt: initialData?.createdAt || new Date().toISOString().split('T')[0]
    }
  });

  const onSubmitHandler: SubmitHandler<CommentFormData> = async (data) => {
    await onSubmit(data);
  };

  const isDisabled = isLoading || isSubmitting;

  return (
    <form onSubmit={handleSubmit(onSubmitHandler)} className="space-y-4">
      <div>
        <label htmlFor="id" className="block text-sm font-medium text-gray-700">
          ID *
        </label>
        <input
          id="id"
          type="text"
          disabled={isDisabled}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          {...register('id', {
            required: 'ID is required'
          })}
        />
        {errors.id && (
          <p className="mt-1 text-sm text-red-600">{errors.id.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="content" className="block text-sm font-medium text-gray-700">
          Content *
        </label>
        <textarea
          id="content"
          rows={4}
          disabled={isDisabled}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          {...register('content', {
            required: 'Content is required'
          })}
        />
        {errors.content && (
          <p className="mt-1 text-sm text-red-600">{errors.content.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="taskId" className="block text-sm font-medium text-gray-700">
          Task ID *
        </label>
        <input
          id="taskId"
          type="text"
          disabled={isDisabled}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          {...register('taskId', {
            required: 'Task ID is required'
          })}
        />
        {errors.taskId && (
          <p className="mt-1 text-sm text-red-600">{errors.taskId.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="authorId" className="block text-sm font-medium text-gray-700">
          Author ID *
        </label>
        <input
          id="authorId"
          type="text"
          disabled={isDisabled}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          {...register('authorId', {
            required: 'Author ID is required'
          })}
        />
        {errors.authorId && (
          <p className="mt-1 text-sm text-red-600">{errors.authorId.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="createdAt" className="block text-sm font-medium text-gray-700">
          Created At *
        </label>
        <input
          id="createdAt"
          type="date"
          disabled={isDisabled}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          {...register('createdAt', {
            required: 'Created At is required'
          })}
        />
        {errors.createdAt && (
          <p className="mt-1 text-sm text-red-600">{errors.createdAt.message}</p>
        )}
      </div>

      <div className="flex justify-end space-x-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={isDisabled}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isDisabled}
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isDisabled ? 'Submitting...' : 'Submit'}
        </button>
      </div>
    </form>
  );
};

export default CommentForm;
```