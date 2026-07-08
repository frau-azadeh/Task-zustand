import { create } from "zustand";
import { persist } from "zustand/middleware";
import { AppState, Task, Tag, ColumnId, FilterState, Priority } from "../types";

const DEFAULT_FILTER: FilterState = {
  priorities: [],
  tags: [],
  dueDateRange: "all",
  search: "",
};

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      tasks: [],
      tags: [],
      filter: DEFAULT_FILTER,
      activeTaskId: null,

      addTask: (task) => {
        const column_tasks = get().tasks.filter(
          (t) => t.columnId === task.columnId,
        );
        const maxOrder =
          column_tasks.length > 0
            ? Math.max(...column_tasks.map((t) => t.order)) + 1
            : 0;
        const newTask: Task = {
          ...task,
          id: `t-${Date.now()}`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          order: maxOrder,
        };
        set((state) => ({ tasks: [...state.tasks, newTask] }));
      },

      updateTask: (id, updates) => {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id
              ? { ...t, ...updates, updatedAt: new Date().toISOString() }
              : t,
          ),
        }));
      },

      deleteTask: (id) => {
        set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) }));
      },

      moveTask: (taskId, toColumn) => {
        const tasks = get().tasks;
        const destTasks = tasks.filter((t) => t.columnId === toColumn);
        const maxOrder =
          destTasks.length > 0
            ? Math.max(...destTasks.map((t) => t.order)) + 1
            : 0;
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  columnId: toColumn,
                  order: maxOrder,
                  updatedAt: new Date().toISOString(),
                }
              : t,
          ),
        }));
      },

      reorderTasks: (columnId, activeId, overId) => {
        const tasks = get().tasks;
        const colTasks = tasks
          .filter((t) => t.columnId === columnId)
          .sort((a, b) => a.order - b.order);

        const activeIndex = colTasks.findIndex((t) => t.id === activeId);
        const overIndex = colTasks.findIndex((t) => t.id === overId);
        if (activeIndex === -1 || overIndex === -1) return;

        const reordered = [...colTasks];
        const [moved] = reordered.splice(activeIndex, 1);
        reordered.splice(overIndex, 0, moved);

        const updated = reordered.map((t, i) => ({ ...t, order: i }));
        set((state) => ({
          tasks: state.tasks.map((t) => {
            const u = updated.find((u) => u.id === t.id);
            return u ? u : t;
          }),
        }));
      },

      addTag: (tag) => {
        const newTag: Tag = { ...tag, id: `tag-${Date.now()}` };
        set((state) => ({ tags: [...state.tags, newTag] }));
      },

      deleteTag: (id) => {
        set((state) => ({
          tags: state.tags.filter((t) => t.id !== id),
          tasks: state.tasks.map((t) => ({
            ...t,
            tags: t.tags.filter((tid) => tid !== id),
          })),
        }));
      },

      setFilter: (filter) => {
        set((state) => ({ filter: { ...state.filter, ...filter } }));
      },

      clearFilter: () => {
        set({ filter: DEFAULT_FILTER });
      },

      setActiveTask: (id) => {
        set({ activeTaskId: id });
      },
    }),
    {
      name: "taskmaster-storage",
      version: 1,
    },
  ),
);

export const selectFilteredTasks = (
  state: AppState,
  columnId: ColumnId,
): Task[] => {
  const { tasks, filter } = state;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return tasks
    .filter((task) => {
      if (task.columnId !== columnId) return false;

      if (filter.search) {
        const q = filter.search.toLowerCase();
        if (
          !task.title.toLowerCase().includes(q) &&
          !task.description.toLowerCase().includes(q)
        )
          return false;
      }

      if (
        filter.priorities.length > 0 &&
        !filter.priorities.includes(task.priority)
      )
        return false;

      if (
        filter.tags.length > 0 &&
        !filter.tags.some((tid) => task.tags.includes(tid))
      )
        return false;

      if (filter.dueDateRange !== "all" && task.dueDate) {
        const due = new Date(task.dueDate);
        due.setHours(0, 0, 0, 0);
        const diff = Math.floor((due.getTime() - today.getTime()) / 86400000);
        if (filter.dueDateRange === "today" && diff !== 0) return false;
        if (filter.dueDateRange === "week" && (diff < 0 || diff > 7))
          return false;
        if (filter.dueDateRange === "overdue" && diff >= 0) return false;
      } else if (filter.dueDateRange !== "all" && !task.dueDate) {
        return false;
      }

      return true;
    })
    .sort((a, b) => a.order - b.order);
};

export const PRIORITY_CONFIG: Record<
  Priority,
  { label: string; color: string; bg: string; border: string; dot: string }
> = {
  low: {
    label: "کم",
    color: "text-slate-500",
    bg: "bg-slate-100",
    border: "border-slate-200",
    dot: "bg-slate-400",
  },
  medium: {
    label: "متوسط",
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-200",
    dot: "bg-amber-400",
  },
  high: {
    label: "زیاد",
    color: "text-orange-600",
    bg: "bg-orange-50",
    border: "border-orange-200",
    dot: "bg-orange-500",
  },
  urgent: {
    label: "فوری",
    color: "text-red-600",
    bg: "bg-red-50",
    border: "border-red-200",
    dot: "bg-red-500",
  },
};

export const COLUMNS = [
  {
    id: "todo" as ColumnId,
    title: "باید انجام شود",
    color: "#6366f1",
    accent: "bg-indigo-500",
    icon: "📋",
  },
  {
    id: "in-progress" as ColumnId,
    title: "در حال انجام",
    color: "#f59e0b",
    accent: "bg-amber-500",
    icon: "⚡",
  },
  {
    id: "done" as ColumnId,
    title: "انجام شد",
    color: "#10b981",
    accent: "bg-emerald-500",
    icon: "✅",
  },
];
