import { useState } from 'react';
import type { FormEvent } from 'react';
import type { NewTask } from '../types';
import { errorMessage } from '../api';

interface TaskFormProps {
  disabled: boolean;
  onAdd: (task: NewTask) => Promise<void>;
}

export function TaskForm({ disabled, onAdd }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled) return;
    setError('');
    if (!title.trim()) {
      setError('Введите название задачи: пустая строка и пробелы не подходят.');
      return;
    }
    if (!subject.trim()) {
      setError('Укажите дисциплину.');
      return;
    }
    try {
      await onAdd({ title: title.trim(), subject: subject.trim() });
      setTitle('');
      setSubject('');
    } catch (error) {
      setError(`Задача не добавлена. ${errorMessage(error)}. Проверьте сервер и повторите.`);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-labelledby="form-title">
      <h2 id="form-title">Новая задача</h2>
      <fieldset disabled={disabled}>
        <div className="form-grid">
          <label htmlFor="task-title">Название задачи
            <input id="task-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Подготовить домашнюю работу" />
          </label>
          <label htmlFor="task-subject">Дисциплина
            <input id="task-subject" value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="Вайб-кодинг" />
          </label>
          <button type="submit">Добавить задачу</button>
        </div>
      </fieldset>
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  );
}
