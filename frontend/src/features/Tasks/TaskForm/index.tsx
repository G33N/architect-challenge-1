import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  useCreateTaskMutation,
  useUpdateTaskMutation,
} from '../../../shared/api/services/tasksApi';
import { Task, TaskStatus } from '../../../shared/types/task.types';
import { Input } from '../../../shared/components/Input';
import { Button } from '../../../shared/components/Button';

interface TaskFormProps {
  task?: Task;
  onCancel?: () => void;
  onSuccess?: () => void;
  autoOpen?: boolean;
}

interface TaskFormData {
  title: string;
  description?: string;
  status: TaskStatus;
  dueDate?: string;
}

const taskSchema = yup.object().shape({
  title: yup.string().required('Title is required').max(255),
  description: yup.string(),
  status: yup
    .string()
    .oneOf([TaskStatus.PENDING, TaskStatus.IN_PROGRESS, TaskStatus.COMPLETED])
    .required(),
  dueDate: yup.string(),
});

export const TaskForm: React.FC<TaskFormProps> = ({
  task,
  onCancel,
  onSuccess,
  autoOpen = false,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [hasAutoOpened, setHasAutoOpened] = useState(false);
  const [createTask, { isLoading: isCreating }] = useCreateTaskMutation();
  const [updateTask, { isLoading: isUpdating }] = useUpdateTaskMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<TaskFormData>({
    resolver: yupResolver(taskSchema),
    defaultValues: task
      ? {
          title: task.title,
          description: task.description || '',
          status: task.status,
          dueDate: task.dueDate
            ? new Date(task.dueDate).toISOString().split('T')[0]
            : '',
        }
      : {
          title: '',
          description: '',
          status: TaskStatus.PENDING,
          dueDate: '',
        },
  });

  const onSubmit = async (data: TaskFormData) => {
    try {
      if (task) {
        await updateTask({
          id: task.id,
          data: {
            title: data.title,
            description: data.description || undefined,
            status: data.status,
            dueDate: data.dueDate || undefined,
          },
        }).unwrap();
      } else {
        await createTask({
          title: data.title,
          description: data.description || undefined,
          status: data.status,
          dueDate: data.dueDate || undefined,
        }).unwrap();
        reset();
      }
      setIsModalOpen(false);
      setHasAutoOpened(false);
      onSuccess?.();
    } catch (error) {
      console.error('Failed to save task:', error);
    }
  };

  useEffect(() => {
    if (autoOpen && !task && !hasAutoOpened) {
      setIsModalOpen(true);
      setHasAutoOpened(true);
    } else if (!autoOpen && hasAutoOpened && !isModalOpen) {
      setHasAutoOpened(false);
    }
  }, [autoOpen, task, hasAutoOpened, isModalOpen]);

  if (!isModalOpen && !task) {
    return (
      <Button onClick={() => setIsModalOpen(true)} variant="primary">
        Create Task
      </Button>
    );
  }

  const formContent = (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Title"
        {...register('title')}
        error={errors.title?.message}
        required
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          {...register('description')}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <select
            {...register('status')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value={TaskStatus.PENDING}>Pending</option>
            <option value={TaskStatus.IN_PROGRESS}>In Progress</option>
            <option value={TaskStatus.COMPLETED}>Completed</option>
          </select>
        </div>
        <Input
          label="Due Date"
          type="date"
          {...register('dueDate')}
          error={errors.dueDate?.message}
        />
      </div>

      <div className="flex justify-end space-x-3">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
        {!task && (
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setIsModalOpen(false);
              reset();
            }}
          >
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          loading={isCreating || isUpdating}
          disabled={isCreating || isUpdating}
        >
          {task ? 'Update' : 'Create'} Task
        </Button>
      </div>
    </form>
  );

  if (task) {
    return formContent;
  }

  return (
    <>
      <Button onClick={() => setIsModalOpen(true)} variant="primary">
        Create Task
      </Button>
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4">
            <h2 className="text-2xl font-bold mb-4">Create New Task</h2>
            {formContent}
          </div>
        </div>
      )}
    </>
  );
};

