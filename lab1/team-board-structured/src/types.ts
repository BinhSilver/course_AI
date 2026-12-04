export type TaskStatus = "todo" | "doing" | "done";

export interface Task {
  id: string;
  title: string;
  assignee?: string;
  status: TaskStatus;
  createdAt: string;
}

export const MAX_TITLE_LENGTH = 80;

export const COLUMNS: ReadonlyArray<{ id: TaskStatus; label: string }> = [
  { id: "todo", label: "To do" },
  { id: "doing", label: "Doing" },
  { id: "done", label: "Done" },
];

export function validateTitle(rawTitle: string): string | null {
  const trimmed = rawTitle.trim();
  if (!trimmed) {
    return "Task title is required.";
  }
  if (trimmed.length > MAX_TITLE_LENGTH) {
    return `Task title must be at most ${MAX_TITLE_LENGTH} characters (currently ${trimmed.length}).`;
  }
  return null;
}

export function createTask(input: {
  title: string;
  assignee?: string;
  status?: TaskStatus;
}): Task {
  const trimmedTitle = input.title.trim();
  const trimmedAssignee = input.assignee?.trim();
  const id =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  return {
    id,
    title: trimmedTitle,
    ...(trimmedAssignee ? { assignee: trimmedAssignee } : {}),
    status: input.status ?? "todo",
    createdAt: new Date().toISOString(),
  };
}
