import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { TasksService } from './tasks.service';
import type { Task } from './task';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  findAll(): Task[] {
    return this.tasksService.findAll();
  }

  @Post()
  create(@Body() body: unknown): Task {
    return this.tasksService.create(body);
  }

  @Patch(':id')
  updateDone(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: unknown,
  ): Task {
    return this.tasksService.updateDone(id, body);
  }
}
