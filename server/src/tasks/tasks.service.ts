import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { Task } from './task';

function asObject(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new BadRequestException('Ожидается JSON-объект');
  }
  return value as Record<string, unknown>;
}

function requiredText(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new BadRequestException(`Поле ${field} должно быть непустой строкой`);
  }
  return value.trim();
}

@Injectable()
export class TasksService {
  private readonly tasks: Task[] = [];
  private nextId = 1;

  findAll(): Task[] {
    return this.tasks.map((task) => ({ ...task }));
  }

  create(body: unknown): Task {
    const data = asObject(body);
    const title = requiredText(data.title, 'title');
    const subject = requiredText(data.subject, 'subject');
    const task: Task = { id: this.nextId++, title, subject, done: false };
    this.tasks.push(task);
    return { ...task };
  }

  updateDone(id: number, body: unknown): Task {
    const task = this.tasks.find((item) => item.id === id);
    if (!task) {
      throw new NotFoundException('Задача не найдена');
    }
    const data = asObject(body);
    if (typeof data.done !== 'boolean') {
      throw new BadRequestException('Поле done должно иметь тип boolean');
    }
    task.done = data.done;
    return { ...task };
  }
}
