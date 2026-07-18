import React, { useMemo, useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  DragOverlay,
  closestCorners,
  useSensor,
  useSensors,
  TouchSensor,
  PointerSensor,
} from "@dnd-kit/core";

import { Task, ColumnId } from "../../types";
import { useStore, COLUMNS } from "../../store";
import { Column } from "../Column/Column";
import { TaskCard } from "../Card/TaskCard";
import { TaskModal } from "../Modal/TaskModal";
import { FilterBar } from "../Filter/FilterBar";
import { StatsBar } from "../UI/StatsBar";

export const Board: React.FC = () => {
  const tasks = useStore((state) => state.tasks);
  const moveTask = useStore((state) => state.moveTask);
  const reorderTasks = useStore((state) => state.reorderTasks);

  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [modalTask, setModalTask] = useState<Task | null | undefined>(undefined);
  const [defaultCol, setDefaultCol] = useState<ColumnId>("todo");
  const [activeTab, setActiveTab] = useState<ColumnId>("todo");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 5 },
    }),
  );

  /**
   * این بخش برای حل مشکل نمایش بعد از رفرش است.
   *
   * اگر داده از Supabase با column_id آمده باشد،
   * یا columnId نداشته باشد،
   * اینجا آن را به فرم قابل استفاده در Board تبدیل می‌کنیم.
   */
  const normalizedTasks = useMemo(() => {
    return tasks.map((task) => {
      const rawTask = task as any;

      return {
        ...task,
        columnId:
          task.columnId ||
          rawTask.column_id ||
          rawTask.column ||
          "todo",
      } as Task;
    });
  }, [tasks]);

  const getTasksByColumn = (columnId: ColumnId) => {
    return normalizedTasks.filter((task) => task.columnId === columnId);
  };

  const handleDragStart = (event: DragStartEvent) => {
    const task = normalizedTasks.find((t) => t.id === String(event.active.id));

    if (task) {
      setActiveTask(task);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const activeTaskItem = normalizedTasks.find(
      (t) => t.id === String(active.id),
    );

    if (!activeTaskItem) return;

    const overColumn = COLUMNS.find((c) => c.id === over.id);

    if (overColumn && activeTaskItem.columnId !== overColumn.id) {
      moveTask(String(active.id), overColumn.id);
      return;
    }

    const overTask = normalizedTasks.find((t) => t.id === String(over.id));

    if (overTask && activeTaskItem.columnId !== overTask.columnId) {
      moveTask(String(active.id), overTask.columnId);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    setActiveTask(null);

    if (!over || active.id === over.id) return;

    const activeTaskItem = normalizedTasks.find(
      (t) => t.id === String(active.id),
    );

    const overTask = normalizedTasks.find((t) => t.id === String(over.id));

    if (
      activeTaskItem &&
      overTask &&
      activeTaskItem.columnId === overTask.columnId
    ) {
      reorderTasks(
        activeTaskItem.columnId,
        String(active.id),
        String(over.id),
      );
    }
  };

  const openNewTask = (columnId: ColumnId) => {
    setDefaultCol(columnId);
    setModalTask(null);
  };

  const openEditTask = (task: Task) => {
    setModalTask(task);
  };

  const closeModal = () => {
    setModalTask(undefined);
  };

  return (
    <main className="min-h-screen bg-[#f8fafc]" dir="rtl">
      <div className="mx-auto max-w-8xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
          <StatsBar />
          <FilterBar />
        </div>

        <div className="flex items-center rounded-xl border border-slate-200 bg-slate-200/50 p-1 backdrop-blur-sm md:hidden">
          {COLUMNS.map((col) => (
            <button
              key={col.id}
              onClick={() => setActiveTab(col.id)}
              className={`
                flex-1 rounded-lg px-3 py-2.5 text-sm font-bold transition-all duration-300
                ${
                  activeTab === col.id
                    ? "scale-[1.02] bg-white text-indigo-600 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }
              `}
            >
              <span className="ml-2">{col.icon}</span>
              {col.title}
            </button>
          ))}
        </div>

        {normalizedTasks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
            هنوز تسکی ثبت نشده
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            <div className="grid grid-cols-1 gap-6 pb-10 md:grid-cols-3">
              {COLUMNS.map((col) => {
                const filteredTasks = getTasksByColumn(col.id);

                return (
                  <div
                    key={col.id}
                    className={`
                      transition-all duration-300
                      ${activeTab === col.id ? "block" : "hidden md:block"}
                    `}
                  >
                    <Column
                      column={col}
                      tasks={filteredTasks}
                      onEditTask={openEditTask}
                      onAddTask={openNewTask}
                    />
                  </div>
                );
              })}
            </div>

            <DragOverlay
              dropAnimation={{
                duration: 250,
                easing: "cubic-bezier(0.18, 0.67, 0.6, 1.22)",
              }}
            >
              {activeTask ? (
                <div
                  className="cursor-grabbing rotate-3 scale-105 opacity-90 shadow-2xl"
                  dir="rtl"
                >
                  <TaskCard task={activeTask} onEdit={() => {}} />
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        )}
      </div>

      {modalTask !== undefined && (
        <TaskModal
          task={modalTask}
          defaultColumn={defaultCol}
          onClose={closeModal}
        />
      )}
    </main>
  );
};
