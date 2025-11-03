import { IsString, IsOptional, IsEnum, IsDateString, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TaskStatus } from '../enums/task-status.enum';

export class UpdateTaskDto {
  @ApiProperty({
    example: 'Complete project documentation',
    description: 'Task title',
    minLength: 1,
    maxLength: 255,
    required: false,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  @IsOptional()
  title?: string;

  @ApiProperty({
    example: 'Write comprehensive documentation for the API endpoints',
    description: 'Task description',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    example: 'in_progress',
    description: 'Task status',
    enum: TaskStatus,
    required: false,
  })
  @IsEnum(TaskStatus)
  @IsOptional()
  status?: TaskStatus;

  @ApiProperty({
    example: '2025-12-31T23:59:59Z',
    description: 'Due date for the task',
    required: false,
  })
  @IsDateString()
  @IsOptional()
  dueDate?: string;
}

