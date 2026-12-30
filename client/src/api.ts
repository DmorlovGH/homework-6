import type { NewTask, Task } from './types';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`/api${path}`, options);
  if (!response.ok) {
    throw new Error(`Ошибка сервера: HTTP ${response.status}`);
  }
  return (await response.json()) as T;
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Не удалось выполнить запрос';
}

export const api = {
  getTasks: (signal?: AbortSignal) => request<Task[]>('/tasks', { signal }),
  createTask: (task: NewTask) => request<Task>('/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task),
  }),
  updateDone: (id: number, done: boolean) => request<Task>(`/tasks/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ done }),
  }),
};
