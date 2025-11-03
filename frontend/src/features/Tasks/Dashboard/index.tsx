import React, { useEffect, useRef } from 'react';
import { TaskList } from '../TaskList';
import { TaskFilters } from '../TaskFilters';
import { TaskForm } from '../TaskForm';
import { useGetTasksQuery } from '../../../shared/api/services/tasksApi';
import { useState } from 'react';
import { TaskStatus, Task } from '../../../shared/types/task.types';

export const Dashboard: React.FC = () => {
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    status: undefined as TaskStatus | undefined,
    search: undefined as string | undefined,
    sortBy: 'createdAt' as 'createdAt' | 'dueDate' | 'title',
    sortOrder: 'desc' as 'asc' | 'desc',
  });

  const { data, isLoading, error } = useGetTasksQuery(filters);
  const [shouldAutoOpenModal, setShouldAutoOpenModal] = useState(false);
  const hasCheckedTasksRef = useRef(false);

  useEffect(() => {
    if (!isLoading && data && data.pagination) {
      const totalTasks = data.pagination.total;
      const hasNoTasks = totalTasks === 0;
      
      if (!hasCheckedTasksRef.current) {
        if (hasNoTasks) {
          setShouldAutoOpenModal(true);
        }
        hasCheckedTasksRef.current = true;
      } else if (!hasNoTasks && shouldAutoOpenModal) {
        setShouldAutoOpenModal(false);
      }
    }
  }, [data, isLoading, shouldAutoOpenModal]);

  const handleFilterChange = (newFilters: Partial<typeof filters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters, page: 1 }));
  };

  const handleTaskCreated = () => {
    setShouldAutoOpenModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Tasks</h1>
        <TaskForm autoOpen={shouldAutoOpenModal} onSuccess={handleTaskCreated} />
      </div>

      <TaskFilters filters={filters} onFilterChange={handleFilterChange} />

      {isLoading && (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      )}

      {error ? (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-600">
            Error loading tasks. Please try again.
          </p>
        </div>
      ) : null}

      {data && (
        <TaskList
          tasks={data.data as Task[]}
          pagination={data.pagination}
          onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
        />
      )}
    </div>
  );
};

export default Dashboard;

