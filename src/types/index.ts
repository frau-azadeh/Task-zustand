export type Priority = "low" | "medium" | "high" | "urgent";

export type ColumnId = "todo" | "in-progress" | "done";

export interface Tag {
  id: string;
  label: string;
  color: string;
  order: number;
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
  startTime?: string;
  endTime?: string;
}

export interface Attachment {
  id: string;
  name: string;
  size: string;
  type: string;
  data: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  tags: string[];
  columnId: ColumnId;
  dueDate: string | null;
  checklist: ChecklistItem[];
  createdAt: string;
  updatedAt: string;
  order: number;
  projectLink?: string;
  attachments?: Attachment[];
  reminderEnabled: boolean;
  reminderTime: string;
  reminderSentFor?: string | null;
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

export type TaskInput = Omit<Task, "id" | "createdAt" | "updatedAt" | "order"> & {
  id?: string;
  createdAt?: string;
  updatedAt?: string;
  order?: number;
};

export interface AppState {
  tasks: Task[];
  tags: Tag[];
  filter: FilterState;
  activeTaskId: string | null;

  setTasks: (tasks: Task[]) => void;
  addTask: (task: TaskInput) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  moveTask: (taskId: string, toColumn: ColumnId, newOrder?: number) => void;
  reorderTasks: (columnId: ColumnId, activeId: string, overId: string) => void;

  addTag: (tag: Omit<Tag, "id" | "order">) => void;
  updateTagsOrder: (tags: Tag[]) => void;
  deleteTag: (id: string) => void;

  setFilter: (filter: Partial<FilterState>) => void;
  clearFilter: () => void;
  setActiveTask: (id: string | null) => void;
}
