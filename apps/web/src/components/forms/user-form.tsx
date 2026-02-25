```tsx
import React from 'react';
import { useForm, Controller } from 'react-hook-form';

interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  createdAt: Date;
  lastActive?: Date;
}

interface UserFormData {
  id: string;
  email: string;
  name: string;
  avatar: string;
  createdAt: string;
  lastActive: string;
}

interface UserFormProps {
  initialData?: Partial<User>;
  onSubmit: (data: UserFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const UserForm: React.FC<UserFormProps> = ({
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
  } = useForm<UserFormData>({
    defaultValues: {
      id: initialData?.id || '',
      email: initialData?.email || '',
      name: initialData?.name || '',
      avatar: initialData?.avatar || '',
      createdAt: initialData?.createdAt 
        ? new Date(initialData.createdAt).toISOString().split('T')[0]
        : new Date().toISOString().split('T')[0],
      lastActive: initialData?.lastActive 
        ? new Date(initialData.lastActive).toISOString().split('T')[0]
        : ''
    }
  });

  const handleFormSubmit = async (data: UserFormData) => {
    try {
      await onSubmit(data);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const isDisabled = isLoading || isSubmitting;

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <div>
        <label htmlFor="id" className="block text-sm font-medium text-gray-700">
          ID *
        </label>
        <input
          id="id"
          type="text"
          disabled={isDisabled}
          {...register('id', {
            required: 'ID is required'
          })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
        />
        {errors.id && (
          <p className="mt-2 text-sm text-red-600">{errors.id.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
          Email *
        </label>
        <input
          id="email"
          type="email"
          disabled={isDisabled}
          {...register('email', {
            required: 'Email is required',
            pattern: {
              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
              message: 'Invalid email address'
            }
          })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
        />
        {errors.email && (
          <p className="mt-2 text-sm text-red-600">{errors.email.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700">
          Name *
        </label>
        <input
          id="name"
          type="text"
          disabled={isDisabled}
          {...register('name', {
            required: 'Name is required'
          })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
        />
        {errors.name && (
          <p className="mt-2 text-sm text-red-600">{errors.name.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="avatar" className="block text-sm font-medium text-gray-700">
          Avatar
        </label>
        <input
          id="avatar"
          type="text"
          disabled={isDisabled}
          {...register('avatar')}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
        />
        {errors.avatar && (
          <p className="mt-2 text-sm text-red-600">{errors.avatar.message}</p>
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
          {...register('createdAt', {
            required: 'Created At is required'
          })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
        />
        {errors.createdAt && (
          <p className="mt-2 text-sm text-red-600">{errors.createdAt.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="lastActive" className="block text-sm font-medium text-gray-700">
          Last Active
        </label>
        <input
          id="lastActive"
          type="date"
          disabled={isDisabled}
          {...register('lastActive')}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
        />
        {errors.lastActive && (
          <p className="mt-2 text-sm text-red-600">{errors.lastActive.message}</p>
        )}
      </div>

      <div className="flex justify-end space-x-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={isDisabled}
          className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isDisabled}
          className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400 disabled:cursor-not-allowed"
        >
          {isDisabled ? 'Submitting...' : 'Submit'}
        </button>
      </div>
    </form>
  );
};

export default UserForm;
```