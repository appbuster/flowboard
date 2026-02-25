```tsx
import React from 'react';
import { useForm } from 'react-hook-form';

interface Task {
  id: string;
  name: string;
}

interface Attachment {
  id: string;
  filename: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  taskId: string;
  uploadedAt: Date;
}

interface AttachmentFormProps {
  initialData?: Partial<Attachment>;
  tasks: Task[];
  onSubmit: (data: Attachment) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

interface AttachmentFormData {
  id: string;
  filename: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  taskId: string;
  uploadedAt: string;
}

const AttachmentForm: React.FC<AttachmentFormProps> = ({
  initialData,
  tasks,
  onSubmit,
  onCancel,
  isLoading = false
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<AttachmentFormData>({
    defaultValues: {
      id: initialData?.id || '',
      filename: initialData?.filename || '',
      fileUrl: initialData?.fileUrl || '',
      fileSize: initialData?.fileSize || 0,
      mimeType: initialData?.mimeType || '',
      taskId: initialData?.taskId || '',
      uploadedAt: initialData?.uploadedAt 
        ? new Date(initialData.uploadedAt).toISOString().slice(0, 16)
        : new Date().toISOString().slice(0, 16)
    }
  });

  const handleFormSubmit = async (data: AttachmentFormData) => {
    const attachmentData: Attachment = {
      ...data,
      uploadedAt: new Date(data.uploadedAt)
    };
    await onSubmit(attachmentData);
  };

  const isFormLoading = isLoading || isSubmitting;

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <div>
        <label htmlFor="id" className="block text-sm font-medium text-gray-700 mb-1">
          ID *
        </label>
        <input
          id="id"
          type="text"
          {...register('id', {
            required: 'ID is required'
          })}
          disabled={isFormLoading}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
        />
        {errors.id && (
          <p className="mt-1 text-sm text-red-600">{errors.id.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="filename" className="block text-sm font-medium text-gray-700 mb-1">
          Filename *
        </label>
        <input
          id="filename"
          type="text"
          {...register('filename', {
            required: 'Filename is required'
          })}
          disabled={isFormLoading}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
        />
        {errors.filename && (
          <p className="mt-1 text-sm text-red-600">{errors.filename.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="fileUrl" className="block text-sm font-medium text-gray-700 mb-1">
          File URL *
        </label>
        <input
          id="fileUrl"
          type="url"
          {...register('fileUrl', {
            required: 'File URL is required',
            pattern: {
              value: /^https?:\/\/.+/,
              message: 'Please enter a valid URL'
            }
          })}
          disabled={isFormLoading}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
        />
        {errors.fileUrl && (
          <p className="mt-1 text-sm text-red-600">{errors.fileUrl.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="fileSize" className="block text-sm font-medium text-gray-700 mb-1">
          File Size (bytes) *
        </label>
        <input
          id="fileSize"
          type="number"
          min="0"
          step="1"
          {...register('fileSize', {
            required: 'File size is required',
            min: {
              value: 0,
              message: 'File size must be 0 or greater'
            },
            valueAsNumber: true
          })}
          disabled={isFormLoading}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
        />
        {errors.fileSize && (
          <p className="mt-1 text-sm text-red-600">{errors.fileSize.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="mimeType" className="block text-sm font-medium text-gray-700 mb-1">
          MIME Type *
        </label>
        <input
          id="mimeType"
          type="text"
          {...register('mimeType', {
            required: 'MIME type is required',
            pattern: {
              value: /^[a-z]+\/[a-z0-9\-\+\.]+$/i,
              message: 'Please enter a valid MIME type (e.g., image/jpeg, application/pdf)'
            }
          })}
          disabled={isFormLoading}
          placeholder="e.g., image/jpeg, application/pdf"
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
        />
        {errors.mimeType && (
          <p className="mt-1 text-sm text-red-600">{errors.mimeType.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="taskId" className="block text-sm font-medium text-gray-700 mb-1">
          Task *
        </label>
        <select
          id="taskId"
          {...register('taskId', {
            required: 'Task is required'
          })}
          disabled={isFormLoading}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
        >
          <option value="">Select a task</option>
          {tasks.map((task) => (
            <option key={task.id} value={task.id}>
              {task.name}
            </option>
          ))}
        </select>
        {errors.taskId && (
          <p className="mt-1 text-sm text-red-600">{errors.taskId.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="uploadedAt" className="block text-sm font-medium text-gray-700 mb-1">
          Uploaded At *
        </label>
        <input
          id="uploadedAt"
          type="datetime-local"
          {...register('uploadedAt', {
            required: 'Upload date is required'
          })}
          disabled={isFormLoading}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
        />
        {errors.uploadedAt && (
          <p className="mt-1 text-sm text-red-600">{errors.uploadedAt.message}</p>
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
            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          )}
          Submit
        </button>
      </div>
    </form>
  );
};

export default AttachmentForm;
```