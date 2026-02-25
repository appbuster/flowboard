```tsx
import React from 'react';
import { useForm } from 'react-hook-form';

interface Board {
  id: string;
  name: string;
}

interface Label {
  id: string;
  name: string;
  color: string;
  boardId: string;
}

interface LabelFormData {
  id: string;
  name: string;
  color: string;
  boardId: string;
}

interface LabelFormProps {
  initialData?: Partial<Label>;
  boards: Board[];
  onSubmit: (data: LabelFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export const LabelForm: React.FC<LabelFormProps> = ({
  initialData,
  boards,
  onSubmit,
  onCancel,
  isLoading = false
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<LabelFormData>({
    defaultValues: {
      id: initialData?.id || '',
      name: initialData?.name || '',
      color: initialData?.color || '#000000',
      boardId: initialData?.boardId || ''
    }
  });

  const handleFormSubmit = async (data: LabelFormData) => {
    try {
      await onSubmit(data);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const isDisabled = isLoading || isSubmitting;

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="label-form">
      <div className="form-group">
        <label htmlFor="id">ID *</label>
        <input
          id="id"
          type="text"
          {...register('id', {
            required: 'ID is required'
          })}
          disabled={isDisabled}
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
              message: 'Name must not be empty'
            }
          })}
          disabled={isDisabled}
        />
        {errors.name && <span className="error">{errors.name.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="color">Color *</label>
        <input
          id="color"
          type="color"
          {...register('color', {
            required: 'Color is required'
          })}
          disabled={isDisabled}
        />
        {errors.color && <span className="error">{errors.color.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="boardId">Board *</label>
        <select
          id="boardId"
          {...register('boardId', {
            required: 'Board is required'
          })}
          disabled={isDisabled}
        >
          <option value="">Select a board</option>
          {boards.map((board) => (
            <option key={board.id} value={board.id}>
              {board.name}
            </option>
          ))}
        </select>
        {errors.boardId && <span className="error">{errors.boardId.message}</span>}
      </div>

      <div className="form-actions">
        <button
          type="button"
          onClick={onCancel}
          disabled={isDisabled}
          className="cancel-button"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isDisabled}
          className="submit-button"
        >
          {isSubmitting ? 'Submitting...' : 'Submit'}
        </button>
      </div>
    </form>
  );
};
```