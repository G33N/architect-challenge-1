import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere, ILike } from 'typeorm';
import { Task } from '../entities/task.entity';
import { TaskStatus } from '../enums/task-status.enum';

interface FindTasksOptions {
  userId: string;
  status?: TaskStatus;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: 'createdAt' | 'dueDate' | 'title';
  sortOrder?: 'asc' | 'desc';
}

@Injectable()
export class TasksRepository {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
  ) {}

  async create(taskData: Partial<Task>): Promise<Task> {
    const task = this.taskRepository.create(taskData);
    return this.taskRepository.save(task);
  }

  async findById(id: string, userId: string): Promise<Task | null> {
    return this.taskRepository.findOne({
      where: { id, userId },
    });
  }

  async findAll(options: FindTasksOptions): Promise<[Task[], number]> {
    const {
      userId,
      status,
      search,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = options;

    const queryBuilder = this.taskRepository.createQueryBuilder('task');

    queryBuilder.where('task.userId = :userId', { userId });

    if (status) {
      queryBuilder.andWhere('task.status = :status', { status });
    }

    if (search) {
      queryBuilder.andWhere(
        '(task.title ILIKE :search OR task.description ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    queryBuilder
      .orderBy(`task.${sortBy}`, sortOrder.toUpperCase() as 'ASC' | 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    return queryBuilder.getManyAndCount();
  }

  async update(id: string, userId: string, taskData: Partial<Task>): Promise<Task> {
    await this.taskRepository.update({ id, userId }, taskData);
    const task = await this.findById(id, userId);
    if (!task) {
      throw new Error(`Task with id ${id} not found after update`);
    }
    return task;
  }

  async delete(id: string, userId: string): Promise<void> {
    await this.taskRepository.delete({ id, userId });
  }

  async countByUserId(userId: string): Promise<number> {
    return this.taskRepository.count({ where: { userId } });
  }
}

