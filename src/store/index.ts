import { create } from "zustand";
import { persist } from "zustand/middleware";

import { AppState, Task, Tag, ColumnId, FilterState } from "../types";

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

      // =======================
      // TASK
      // =======================
      setTasks: (tasks) => {
        set({ tasks });
      },

      addTask: (task) => {
        const columnTasks = get().tasks.filter(
          (t) => t.columnId === task.columnId,
        );

        const maxOrder = columnTasks.length
          ? Math.max(...columnTasks.map((t) => t.order)) + 1
          : 0;

        // برای جلوگیری از خطای TypeScript فیلد id احتمالی را از ورودی استخراج می‌کنیم
        const incomingTask = task as Partial<Task>;

        const newTask: Task = {
          ...task,
          id: incomingTask.id || `t-${Date.now()}`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          order: maxOrder,
          reminderEnabled: task.reminderEnabled ?? true,
          reminderTime: task.reminderTime ?? "08:00",
          reminderSentFor: incomingTask.reminderSentFor ?? null,
        };

        set((state) => ({
          tasks: [...state.tasks, newTask],
        }));
      },

      updateTask: (id, updates) => {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  ...updates,
                  updatedAt: new Date().toISOString(),
                }
              : t,
          ),
        }));
      },

      deleteTask: (id) => {
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== id),
        }));
      },

      moveTask: (taskId, toColumn) => {
        const destination = get().tasks.filter((t) => t.columnId === toColumn);

        const order = destination.length
          ? Math.max(...destination.map((t) => t.order)) + 1
          : 0;

        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  columnId: toColumn,
                  order,
                  updatedAt: new Date().toISOString(),
                }
              : t,
          ),
        }));
      },

      reorderTasks: (columnId, activeId, overId) => {
        const list = get()
          .tasks.filter((t) => t.columnId === columnId)
          .sort((a, b) => a.order - b.order);

        const oldIndex = list.findIndex((t) => t.id === activeId);
        const newIndex = list.findIndex((t) => t.id === overId);

        if (oldIndex === -1 || newIndex === -1) return;

        const moved = [...list];
        const [item] = moved.splice(oldIndex, 1);
        moved.splice(newIndex, 0, item);

        const updated = moved.map((t, i) => ({
          ...t,
          order: i,
        }));

        set((state) => ({
          tasks: state.tasks.map((task) => {
            const found = updated.find((u) => u.id === task.id);
            return found ? found : task;
          }),
        }));
      },

      // =======================
      // TAG
      // =======================
      addTag: (tag) => {
        const newTag: Tag = {
          ...tag,
          id: `tag-${Date.now()}`,
          order: get().tags.length,
        };

        set((state) => ({
          tags: [...state.tags, newTag],
        }));
      },

      updateTagsOrder: (tags) => {
        set({
          tags: tags.map((t, index) => ({
            ...t,
            order: index,
          })),
        });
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

      // =======================
      // FILTER
      // =======================
      setFilter: (filterUpdates) => {
        set((state) => ({
          filter: {
            ...(state.filter || DEFAULT_FILTER),
            ...filterUpdates,
          },
        }));
      },

      clearFilter: () => {
        set({
          filter: DEFAULT_FILTER,
        });
      },

      setActiveTask: (id) => {
        set({
          activeTaskId: id,
        });
      },
    }),
    {
      name: "taskmaster-storage",
      version: 2,
      merge: (persistedState: any, currentState) => {
        return {
          ...currentState,
          ...persistedState,
          filter: persistedState?.filter || DEFAULT_FILTER,
        };
      },
    },
  ),
);

// اصلاح و بهینه‌سازی منطق فیلترها در سلکتور
export const selectFilteredTasks = (
  state: AppState,
  columnId: ColumnId,
): Task[] => {
  const { tasks, filter } = state;

  // لایه دفاعی برای جلوگیری از ارور در صورت لود نشدن درست فیلترها
  const activeFilter = filter || DEFAULT_FILTER;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return tasks
    .filter((task) => {
      // 1. بررسی ستون
      if (task.columnId !== columnId) return false;

      // 2. فیلتر جستجو (عنوان و توضیحات)
      if (activeFilter.search && activeFilter.search.trim() !== "") {
        const q = activeFilter.search.toLowerCase().trim();
        const titleMatch = task.title?.toLowerCase().includes(q) || false;
        const descMatch = task.description?.toLowerCase().includes(q) || false;
        if (!titleMatch && !descMatch) return false;
      }

      // 3. فیلتر اولویت
      if (
        activeFilter.priorities &&
        activeFilter.priorities.length > 0 &&
        !activeFilter.priorities.includes(task.priority)
      ) {
        return false;
      }

      // 4. فیلتر برچسب‌ها
      if (activeFilter.tags && activeFilter.tags.length > 0) {
        if (!task.tags || !task.tags.some((id) => activeFilter.tags.includes(id))) {
          return false;
        }
      }

      // 5. فیلتر تاریخ تحویل (Due Date)
      if (activeFilter.dueDateRange && activeFilter.dueDateRange !== "all") {
        if (!task.dueDate) {
          return false;
        }

        const due = new Date(task.dueDate);
        due.setHours(0, 0, 0, 0);

        const diffTime = due.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (activeFilter.dueDateRange === "today" && diffDays !== 0) {
          return false;
        }
        if (
          activeFilter.dueDateRange === "week" &&
          (diffDays < 0 || diffDays > 7)
        ) {
          return false;
        }
        if (activeFilter.dueDateRange === "overdue" && diffDays >= 0) {
          return false;
        }
      }

      return true;
    })
    .sort((a, b) => a.order - b.order);
};

export const PRIORITY_CONFIG = {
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
