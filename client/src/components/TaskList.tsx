import type { Task } from '../types';

interface TaskListProps {
  tasks: Task[];
  disabled: boolean;
  pendingId: number | null;
  onToggle: (task: Task) => void;
}

export function TaskList({ tasks, disabled, pendingId, onToggle }: TaskListProps) {
  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <li key={task.id} className={task.done ? 'task done' : 'task'}>
          <div className="task-content">
            <span className="subject">{task.subject}</span>
            <h3>{task.title}</h3>
            <span className="task-status">{task.done ? 'Выполнено' : 'В работе'}</span>
          </div>
          <button className="secondary" disabled={disabled} onClick={() => onToggle(task)} aria-label={`${task.done ? 'Вернуть в работу' : 'Отметить выполненной'}: ${task.title}`}>
            {pendingId === task.id ? 'Сохраняем…' : task.done ? 'Вернуть в работу' : 'Отметить выполненной'}
          </button>
        </li>
      ))}
    </ul>
  );
}
