import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { TasksRepository } from './repositories/task.repository';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { FilterTaskDto } from './dto/filter-task.dto';
import { Task } from './entities/task.entity';

@Injectable()
export class TasksService {
  constructor(private readonly tasksRepository: TasksRepository) {}

  async create(createTaskDto: CreateTaskDto, userId: string): Promise<Task> {
    const taskData = {
      ...createTaskDto,
      userId,
      dueDate: createTaskDto.dueDate
        ? new Date(createTaskDto.dueDate)
        : null,
    };

    return this.tasksRepository.create(taskData);
  }

  async findAll(
    userId: string,
    filterDto: FilterTaskDto,
  ): Promise<{ data: Task[]; pagination: any }> {
    const [tasks, total] = await this.tasksRepository.findAll({
      userId,
      status: filterDto.status,
      search: filterDto.search,
      page: filterDto.page,
      limit: filterDto.limit,
      sortBy: filterDto.sortBy,
      sortOrder: filterDto.sortOrder,
    });

    const totalPages = Math.ceil(total / (filterDto.limit || 10));

    return {
      data: tasks,
      pagination: {
        page: filterDto.page || 1,
        limit: filterDto.limit || 10,
        total,
        totalPages,
      },
    };
  }

  async findOne(id: string, userId: string): Promise<Task> {
    const task = await this.tasksRepository.findById(id, userId);

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  async update(
    id: string,
    userId: string,
    updateTaskDto: UpdateTaskDto,
  ): Promise<Task> {
    const existingTask = await this.tasksRepository.findById(id, userId);

    if (!existingTask) {
      throw new NotFoundException('Task not found');
    }

    const updateData: Partial<Task> = {
      title: updateTaskDto.title,
      description: updateTaskDto.description,
      status: updateTaskDto.status,
      dueDate: updateTaskDto.dueDate ? new Date(updateTaskDto.dueDate) : undefined,
    };

    return this.tasksRepository.update(id, userId, updateData);
  }

  async delete(id: string, userId: string): Promise<void> {
    const task = await this.tasksRepository.findById(id, userId);

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    await this.tasksRepository.delete(id, userId);
  }

  async updateStatus(
    id: string,
    userId: string,
    status: string,
  ): Promise<Task> {
    return this.update(id, userId, { status: status as any });
  }
}

