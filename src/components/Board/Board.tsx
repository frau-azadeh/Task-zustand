// src/components/Board/Board.tsx
import React, { useState } from "react";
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
import { useStore, selectFilteredTasks, COLUMNS } from "../../store";
import { Column } from "../Column/Column";
import { TaskCard } from "../Card/TaskCard";
import { TaskModal } from "../Modal/TaskModal";
import { FilterBar } from "../Filter/FilterBar";
import { StatsBar } from "../UI/StatsBar";

export const Board: React.FC = () => {
  const store = useStore();
  const { moveTask, reorderTasks } = store;

  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [modalTask, setModalTask] = useState<Task | null | undefined>(
    undefined,
  );
  const [defaultCol, setDefaultCol] = useState<ColumnId>("todo");

  // برای مدیریت ستون فعال در موبایل
  const [activeTab, setActiveTab] = useState<ColumnId>("todo");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 5 },
    }),
  );

  // Drag Handlers
  const handleDragStart = (event: DragStartEvent) => {
    const task = store.tasks.find((t) => t.id === event.active.id);
    if (task) setActiveTask(task);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const activeTask = store.tasks.find((t) => t.id === active.id);
    if (!activeTask) return;

    const overColumn = COLUMNS.find((c) => c.id === over.id);
    if (overColumn && activeTask.columnId !== overColumn.id) {
      moveTask(String(active.id), overColumn.id as ColumnId);
      return;
    }

    const overTask = store.tasks.find((t) => t.id === over.id);
    if (overTask && activeTask.columnId !== overTask.columnId) {
      moveTask(String(active.id), overTask.columnId);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);
    if (!over || active.id === over.id) return;
    const activeTaskItem = store.tasks.find((t) => t.id === active.id);
    const overTask = store.tasks.find((t) => t.id === over.id);

    if (
      activeTaskItem &&
      overTask &&
      activeTaskItem.columnId === overTask.columnId
    ) {
      reorderTasks(activeTaskItem.columnId, String(active.id), String(over.id));
    }
  };

  const openNewTask = (columnId: ColumnId) => {
    setDefaultCol(columnId);
    setModalTask(null);
  };

  const openEditTask = (task: Task) => setModalTask(task);
  const closeModal = () => setModalTask(undefined);

  return (
    <main className="min-h-screen bg-[#f8fafc]" dir="rtl">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* نوار آمار و فیلتر */}
        <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
          <StatsBar />
          <FilterBar />
        </div>

        {/* نوار تب مخصوص موبایل */}
        <div className="flex md:hidden items-center p-1 bg-slate-200/50 backdrop-blur-sm rounded-xl border border-slate-200">
          {COLUMNS.map((col) => (
            <button
              key={col.id}
              onClick={() => setActiveTab(col.id)}
              className={`
                flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-bold rounded-lg transition-all duration-300
                ${
                  activeTab === col.id
                    ? "bg-white text-indigo-600 shadow-sm scale-[1.02]"
                    : "text-slate-500 hover:text-slate-700"
                }
              `}
            >
              <span>{col.icon}</span>
              {col.title}
            </button>
          ))}
        </div>

        {/* بورد کانبان */}
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full pb-10">
            {COLUMNS.map((col) => {
              const filteredTasks = selectFilteredTasks(store as any, col.id);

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

          {/* این بخش DragOverlay مهم‌ترین قسمت برای جلوگیری از به‌هم‌ریختگی در حالت کشیدن است */}
          <DragOverlay
            dropAnimation={{
              duration: 250,
              easing: "cubic-bezier(0.18, 0.67, 0.6, 1.22)",
            }}
          >
            {activeTask ? (
              <div
                className="opacity-90 rotate-3 scale-105 shadow-2xl cursor-grabbing"
                dir="rtl"
              >
                <TaskCard task={activeTask} onEdit={() => {}} />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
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
