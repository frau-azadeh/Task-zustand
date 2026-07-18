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

      // =======================
      // TASK
      // =======================

      addTask: (task) => {
        const columnTasks = get().tasks.filter(
          (t) => t.columnId === task.columnId,
        );

        const maxOrder = columnTasks.length
          ? Math.max(...columnTasks.map((t) => t.order)) + 1
          : 0;

        const newTask: Task = {
          ...task,

          id: `t-${Date.now()}`,

          createdAt: new Date().toISOString(),

          updatedAt: new Date().toISOString(),

          order: maxOrder,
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

      // ذخیره ترتیب Drag & Drop تگ ها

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

      setFilter: (filter) => {
        set((state) => ({
          filter: {
            ...state.filter,

            ...filter,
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
        filter.priorities.length &&
        !filter.priorities.includes(task.priority)
      )
        return false;

      if (
        filter.tags.length &&
        !filter.tags.some((id) => task.tags.includes(id))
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
      } else if (filter.dueDateRange !== "all" && !task.dueDate) return false;

      return true;
    })

    .sort((a, b) => a.order - b.order);
};

export const PRIORITY_CONFIG: Record<
  Priority,
  {
    label: string;

    color: string;

    bg: string;

    border: string;

    dot: string;
  }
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
