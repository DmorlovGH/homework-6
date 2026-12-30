import { useCallback, useEffect, useRef, useState } from 'react';
import { api, errorMessage } from './api';
import { TaskForm } from './components/TaskForm';
import { TaskList } from './components/TaskList';
import type { NewTask, Task } from './types';
import './App.css';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const [pendingId, setPendingId] = useState<number | null>(null);
  const mutationInProgress = useRef(false);

  const loadTasks = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setLoadError('');
    setActionError('');
    setNotice('');
    try {
      const result = await api.getTasks(signal);
      if (!signal?.aborted) {
        setTasks(result);
        setLoaded(true);
      }
    } catch (error) {
      if (!signal?.aborted) {
        setLoadError(`Не удалось загрузить список. ${errorMessage(error)}. Проверьте сервер и нажмите «Обновить список».`);
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadTasks(controller.signal);
    return () => controller.abort();
  }, [loadTasks]);

  async function addTask(input: NewTask) {
    if (mutationInProgress.current) throw new Error('Дождитесь завершения предыдущего запроса');
    mutationInProgress.current = true;
    setSaving(true);
    setNotice('');
    setActionError('');
    try {
      const created = await api.createTask(input);
      setTasks((current) => [...current, created]);
      setNotice(`Добавлена задача «${created.title}».`);
    } finally {
      mutationInProgress.current = false;
      setSaving(false);
    }
  }

  async function toggleTask(task: Task) {
    if (mutationInProgress.current) return;
    mutationInProgress.current = true;
    setSaving(true);
    setPendingId(task.id);
    setActionError('');
    setNotice('');
    try {
      const updated = await api.updateDone(task.id, !task.done);
      setTasks((current) => current.map((item) => item.id === updated.id ? updated : item));
      setNotice('Статус задачи сохранён.');
    } catch (error) {
      setActionError(`Статус не изменён. ${errorMessage(error)}. Повторите после восстановления сервера.`);
    } finally {
      mutationInProgress.current = false;
      setSaving(false);
      setPendingId(null);
    }
  }

  const search = query.trim().toLocaleLowerCase('ru');
  const filteredTasks = tasks.filter((task) =>
    `${task.title} ${task.subject}`.toLocaleLowerCase('ru').includes(search),
  );
  const unavailable = loading || !loaded || Boolean(loadError);

  return (
    <main className="app-shell">
      <header className="page-header">
        <div><p className="eyebrow">УЧЕБНЫЙ ПЛАН</p><h1>Мои задачи</h1><p className="subtitle">Учёба по шагам – от новой задачи до готового результата.</p></div>
        <span className="header-icon" aria-hidden="true">✓</span>
      </header>
      <section className="panel">
        <TaskForm disabled={saving || unavailable} onAdd={addTask} />
      </section>
      <section className="panel" aria-labelledby="list-title" aria-busy={loading}>
        <div className="list-heading"><h2 id="list-title">Список задач</h2><button className="secondary" disabled={loading || saving} onClick={() => void loadTasks()}>Обновить список</button></div>
        <p>
          Всего задач: {tasks.length} · Выполнено:{' '}
          {tasks.filter((task) => task.done).length}
        </p>
        <p>
          Введите часть названия задачи или дисциплины. Например: «ДЗ» или «Вайб».
        </p>
        <label className="search-label" htmlFor="task-search">Поиск по названию и дисциплине
          <input id="task-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Например, React или безопасность" />
        </label>

        {query && (
          <button type="button" className="secondary" onClick={() => setQuery('')}>
            Сбросить поиск
          </button>
        )}
        {loading && <p className="empty" role="status">Загружаем задачи…</p>}

        {!loading && loadError && <p className="error" role="alert">{loadError}</p>}
        {!loading && !loadError && loaded && (
          tasks.length === 0 ? <p className="empty">Задач пока нет. Добавьте первую через форму выше.</p>
          : filteredTasks.length === 0 ? <p className="empty">По вашему запросу ничего не найдено.</p>
          : <TaskList tasks={filteredTasks} disabled={saving} pendingId={pendingId} onToggle={(task) => void toggleTask(task)} />
        )}
        {actionError && <p className="error" role="alert">{actionError}</p>}
        <p className="notice" role="status">{notice}</p>
      </section>
      <footer>Данные хранятся на сервере в памяти и очищаются при его перезапуске.</footer>
    </main>
  );
}
