import { useEffect, useState, type SubmitEvent } from "react";
import { loadTasks, saveTasks } from "./storage.ts";
import {
  COLUMNS,
  MAX_TITLE_LENGTH,
  createTask,
  validateTitle,
  type Task,
  type TaskStatus,
} from "./types.ts";

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Unknown date";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [title, setTitle] = useState("");
  const [assignee, setAssignee] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const trimmedLength = title.trim().length;
  const isOverLimit = trimmedLength > MAX_TITLE_LENGTH;

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validateTitle(title);
    if (validationError) {
      setError(validationError);
      return;
    }

    const newTask = createTask({ title, assignee, status: "todo" });
    setTasks((prev) => [newTask, ...prev]);
    setTitle("");
    setAssignee("");
    setError(null);
  }

  function handleMove(id: string, nextStatus: TaskStatus) {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, status: nextStatus } : task))
    );
  }

  function handleDelete(id: string) {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>Team Board</h1>
          <p className="subtitle">Track team tasks across To do, Doing, and Done.</p>
        </div>
      </header>

      <form className="task-form" onSubmit={handleSubmit} noValidate>
        <div className="field-group field-title">
          <label htmlFor="task-title">
            Title <span className="required">*</span>
          </label>
          <input
            id="task-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g. Write PRD draft"
            aria-invalid={error !== null}
            aria-describedby="title-hint"
          />
          <span
            id="title-hint"
            className={`char-count ${isOverLimit ? "char-count-error" : ""}`}
          >
            {trimmedLength}/{MAX_TITLE_LENGTH}
          </span>
        </div>

        <div className="field-group">
          <label htmlFor="task-assignee">Assignee (optional)</label>
          <input
            id="task-assignee"
            type="text"
            value={assignee}
            onChange={(e) => setAssignee(e.target.value)}
            placeholder="e.g. Lan"
          />
        </div>

        <button type="submit" className="btn-primary">
          Add task
        </button>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </form>

      <main className="board">
        {COLUMNS.map((column) => {
          const columnTasks = tasks.filter((t) => t.status === column.id);
          return (
            <section
              key={column.id}
              className="column"
              aria-labelledby={`col-heading-${column.id}`}
            >
              <div className="column-header">
                <h2 id={`col-heading-${column.id}`}>{column.label}</h2>
                <span className="badge">{columnTasks.length}</span>
              </div>

              {columnTasks.length === 0 ? (
                <p className="empty-state">No tasks yet.</p>
              ) : (
                <ul className="task-list">
                  {columnTasks.map((task) => (
                    <li key={task.id} className="task-card">
                      <p className="task-title">{task.title}</p>
                      <div className="task-meta">
                        <span>{task.assignee ? task.assignee : "Unassigned"}</span>
                        <span>{formatDate(task.createdAt)}</span>
                      </div>
                      <div className="task-actions">
                        {COLUMNS.filter((c) => c.id !== task.status).map((target) => (
                          <button
                            key={target.id}
                            type="button"
                            className="btn-secondary"
                            onClick={() => handleMove(task.id, target.id)}
                          >
                            Move to {target.label}
                          </button>
                        ))}
                        <button
                          type="button"
                          className="btn-danger"
                          onClick={() => handleDelete(task.id)}
                          aria-label={`Delete ${task.title}`}
                        >
                          Delete
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </main>
    </div>
  );
}
