export type Priority = "low" | "medium" | "high" | "urgent";
export type ColumnId = "todo" | "in-progress" | "done";

export interface Tag {
  id: string;
  label: string;
  color: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  tags: string[]; // tag ids
  columnId: ColumnId;
  dueDate: string | null; // ISO date string
  checklist: ChecklistItem[];
  createdAt: string;
  updatedAt: string;
  order: number;
  projectLink?: string;
  attachments?: { name: string; size: string; type: string; data: string }[];
}

export interface Column {
  id: ColumnId;
  title: string;
  color: string;
  accent: string;
  icon: string;
}

export interface FilterState {
  priorities: Priority[];
  tags: string[];
  dueDateRange: "all" | "today" | "week" | "overdue";
  search: string;
}

export interface AppState {
  tasks: Task[];
  tags: Tag[];
  filter: FilterState;
  activeTaskId: string | null;

  // Actions
  addTask: (
    task: Omit<Task, "id" | "createdAt" | "updatedAt" | "order">,
  ) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  moveTask: (taskId: string, toColumn: ColumnId, newOrder?: number) => void;
  reorderTasks: (columnId: ColumnId, activeId: string, overId: string) => void;

  addTag: (tag: Omit<Tag, "id">) => void;
  deleteTag: (id: string) => void;

  setFilter: (filter: Partial<FilterState>) => void;
  clearFilter: () => void;

  setActiveTask: (id: string | null) => void;
}
