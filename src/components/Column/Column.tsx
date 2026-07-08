import React, { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { ColumnId, Task } from '../../types';
import { TaskCard } from '../Card/TaskCard';

interface ColConfig {
  id: ColumnId;
  title: string;
  color: string;
  accent: string;
  icon: string;
}

interface Props {
  column: ColConfig;
  tasks: Task[];
  onAddTask: (columnId: ColumnId) => void;
  onEditTask: (task: Task) => void;
}

export const Column: React.FC<Props> = ({ column, tasks, onAddTask, onEditTask }) => {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });
  const [hovered, setHovered] = useState(false);

  const taskIds = tasks.map(t => t.id);

  return (
    <div
      className="flex flex-col w-[30rem] flex-shrink-0 animate-fade-in"
      style={{ animationDelay: column.id === 'todo' ? '0ms' : column.id === 'in-progress' ? '80ms' : '160ms' }}
    >
      {/* Column header */}
      <div className="glass rounded-2xl border border-white/60 shadow-card mb-3 overflow-hidden">
        {/* Color stripe */}
        <div className="h-1" style={{ background: column.color }} />

        <div className="px-4 py-3 flex items-center justify-between" dir='rtl'>
          <div className="flex items-center gap-2.5">
            <span className="text-lg leading-none">{column.icon}</span>
            <div>
              <h2 className="text-sm font-bold text-slate-800">{column.title}</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {tasks.length} {tasks.length === 1 ? 'وظیفه' : 'وظیفه'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {/* Task count badge */}
            <span
              className="text-xs font-bold px-2 py-0.5 rounded-full text-white"
              style={{ background: column.color }}
            >
              {tasks.length}
            </span>
          </div>
        </div>
      </div>

      {/* Droppable area */}
      <div
        ref={setNodeRef}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={`
          flex-1 rounded-2xl p-2 min-h-[200px] transition-all duration-200
          border-2 border-dashed
          ${isOver
            ? 'border-brand-400 bg-brand-50/40 shadow-glow'
            : 'border-surface-200 bg-surface-50/60'}
        `}
      >
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-2">
            {tasks.map(task => (
              <TaskCard key={task.id} task={task} onEdit={onEditTask} />
            ))}
          </div>
        </SortableContext>

        {/* Empty state */}
        {tasks.length === 0 && (
          <div className="flex flex-col items-center justify-center py-10 text-slate-300">
            <div className="text-4xl mb-2 opacity-40">{column.icon}</div>
            <p className="text-xs font-medium">اینجا رها کنید</p>
          </div>
        )}
      </div>

      {/* Add task button */}
      <button
        onClick={() => onAddTask(column.id)}
        className={`
          mt-2 flex items-center justify-center gap-2 w-full py-2.5 px-4
          rounded-xl border-2 border-dashed text-sm font-medium
          transition-all duration-200 group
          ${hovered || isOver
            ? 'border-brand-300 text-brand-600 bg-brand-50'
            : 'border-surface-200 text-slate-400 hover:border-brand-300 hover:text-brand-600 hover:bg-brand-50'}
        `}
      >
        <Plus size={16} className="transition-transform group-hover:rotate-90 duration-200" />
        افزودن وظیفه
      </button>
    </div>
  );
};
