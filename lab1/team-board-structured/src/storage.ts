import { MAX_TITLE_LENGTH, type Task, type TaskStatus } from "./types.ts";

export const STORAGE_KEY = "team-board.tasks.v1";

const VALID_STATUSES = new Set<TaskStatus>(["todo", "doing", "done"]);

const DEFAULT_TASKS: Task[] = [
  {
    id: "seed-1",
    title: "Write PRD draft",
    assignee: "Lan",
    status: "todo",
    createdAt: new Date().toISOString(),
  },
];

function isValidTask(value: unknown): value is Task {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.title === "string" &&
    candidate.title.trim().length > 0 &&
    candidate.title.trim().length <= MAX_TITLE_LENGTH &&
    typeof candidate.status === "string" &&
    VALID_STATUSES.has(candidate.status as TaskStatus) &&
    typeof candidate.createdAt === "string" &&
    (candidate.assignee === undefined || typeof candidate.assignee === "string")
  );
}

export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return DEFAULT_TASKS;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidTask);
  } catch {
    return [];
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota or disabled storage errors gracefully
  }
}
