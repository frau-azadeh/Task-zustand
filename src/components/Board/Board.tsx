import React, { useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  TouchSensor,
} from '@dnd-kit/core';
import { Task, ColumnId } from '../../types';
import { useStore, selectFilteredTasks, COLUMNS } from '../../store';
import { Column } from '../Column/Column';
import { TaskCard } from '../Card/TaskCard';
import { TaskModal } from '../Modal/TaskModal';
import { FilterBar } from '../Filter/FilterBar';
import { StatsBar } from '../UI/StatsBar';

export const Board: React.FC = () => {
  const store = useStore();
  const { moveTask, reorderTasks } = store;

  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [modalTask, setModalTask]   = useState<Task | null | undefined>(undefined); // undefined = closed, null = new
  const [defaultCol, setDefaultCol] = useState<ColumnId>('todo');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor,   { activationConstraint: { delay: 200, tolerance: 8 } })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const task = store.tasks.find(t => t.id === event.active.id);
    if (task) setActiveTask(task);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const activeTask = store.tasks.find(t => t.id === active.id);
    if (!activeTask) return;

    // Dropped over a column directly
    const overColumn = COLUMNS.find(c => c.id === over.id);
    if (overColumn && activeTask.columnId !== overColumn.id) {
      moveTask(String(active.id), overColumn.id as ColumnId);
      return;
    }

    // Dropped over another task
    const overTask = store.tasks.find(t => t.id === over.id);
    if (overTask && activeTask.columnId !== overTask.columnId) {
      moveTask(String(active.id), overTask.columnId);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over || active.id === over.id) return;

    const activeTaskItem = store.tasks.find(t => t.id === active.id);
    const overTask       = store.tasks.find(t => t.id === over.id);

    if (activeTaskItem && overTask && activeTaskItem.columnId === overTask.columnId) {
      reorderTasks(activeTaskItem.columnId, String(active.id), String(over.id));
    }
  };

  const openNewTask = (columnId: ColumnId) => {
    setDefaultCol(columnId);
    setModalTask(null);
  };

  const openEditTask = (task: Task) => {
    setModalTask(task);
  };

  const closeModal = () => setModalTask(undefined);

  return (
    <div className="min-h-screen">
      <div className="w-[95rem] mx-auto px-4 sm:px-6 py-6 space-y-4">
        {/* Stats */}
        <StatsBar />

        {/* Filter */}
        <FilterBar />

        {/* Board */}
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-4 overflow-x-auto pb-4">
            {COLUMNS.map(col => {
              const filteredTasks = selectFilteredTasks(
                { ...store } as any,
                col.id
              );
              return (
                <Column
                  key={col.id}
                  column={col}
                  tasks={filteredTasks}
                  onAddTask={openNewTask}
                  onEditTask={openEditTask}
                />
              );
            })}
          </div>

          {/* Drag overlay */}
          <DragOverlay dropAnimation={{
            duration: 200,
            easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)',
          }}>
            {activeTask && (
              <div className="dragging-card rotate-2 scale-105">
                <TaskCard task={activeTask} onEdit={() => {}} />
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Modal */}
      {modalTask !== undefined && (
        <TaskModal
          task={modalTask}
          defaultColumn={defaultCol}
          onClose={closeModal}
        />
      )}
    </div>
  );
};
