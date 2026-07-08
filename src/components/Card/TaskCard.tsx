import React, { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {  Tag, CheckSquare, Trash2, Edit3, GripVertical, AlertCircle } from 'lucide-react';
import { Task } from '../../types';
import { useStore, PRIORITY_CONFIG } from '../../store';
import { formatDueDate } from '../../utils';

interface Props {
  task: Task;
  onEdit: (task: Task) => void;
}

export const TaskCard: React.FC<Props> = ({ task, onEdit }) => {
  const { tags: allTags, deleteTask } = useStore();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const {
    attributes, listeners, setNodeRef,
    transform, transition, isDragging,
  } = useSortable({ id: task.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const due = formatDueDate(task.dueDate);
  const pConf = PRIORITY_CONFIG[task.priority];
  const taskTags = allTags.filter(t => task.tags.includes(t.id));
  const checkedCount = task.checklist.filter(c => c.done).length;
  const totalCount = task.checklist.length;
  const progress = totalCount > 0 ? (checkedCount / totalCount) * 100 : 0;
  // const isOverdue = task.dueDate && due.color.includes('red') && !due.label.includes('');

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (showDeleteConfirm) {
      deleteTask(task.id);
    } else {
      setShowDeleteConfirm(true);
      setTimeout(() => setShowDeleteConfirm(false), 2500);
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(task);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        relative bg-white rounded-xl border border-surface-200
        shadow-card card-hover group cursor-pointer
        animate-slide-in select-none
        ${isDragging ? 'ring-2 ring-brand-400 shadow-glow' : ''}
      `}
      onClick={() => onEdit(task)}
    >
      {/* Priority accent stripe */}
      <div
        className="absolute top-0 left-0 bottom-0 w-1 rounded-l-xl"
        style={{
          background: task.priority === 'urgent' ? '#ef4444' :
            task.priority === 'high' ? '#f97316' :
              task.priority === 'medium' ? '#f59e0b' : '#94a3b8',
        }}
      />

      <div className="p-3 pl-4" dir='rtl'>
        {/* Header row */}
        <div className="flex items-start gap-2 mb-[1.5rem]">
          {/* Drag handle */}
          <button
            {...attributes}
            {...listeners}
            onClick={e => e.stopPropagation()}
            className="mt-0.5 text-slate-300 hover:text-slate-500 transition-colors cursor-grab active:cursor-grabbing flex-shrink-0 opacity-0 group-hover:opacity-100"
          >
            <GripVertical size={16} />
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className={`text-sm font-semibold text-slate-800 leading-snug flex-1
                ${task.columnId === 'done' ? 'line-through text-slate-400' : ''}`}>
                {task.title}
              </h3>

              {/* Priority badge */}
              <span className={`tag-chip flex-shrink-0 ${pConf.bg} ${pConf.color} ${pConf.border}`}>
                <span className={`priority-dot ${pConf.dot}`} />
                {pConf.label}
              </span>
            </div>

            {task.description && (
              <p className="text-xs text-slate-400 mt-1 leading-relaxed line-clamp-2">
                {task.description}
              </p>
            )}
          </div>
        </div>

        {/* Tags */}
        {taskTags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2 pl-6">
            {taskTags.map(tag => (
              <span
                key={tag.id}
                className="tag-chip border"
                style={{
                  backgroundColor: tag.color + '18',
                  color: tag.color,
                  borderColor: tag.color + '40',
                }}
              >
                <Tag size={9} />
                {tag.label}
              </span>
            ))}
          </div>
        )}

        {/* Checklist progress */}
        {totalCount > 0 && (
          <div className="pl-6 mb-2">
            <div className="flex items-center justify-between mb-1">
              <span className="flex items-center gap-1 text-xs text-slate-400">
                <CheckSquare size={11} />
                {checkedCount}/{totalCount}
              </span>
              <span className="text-xs text-slate-400">{Math.round(progress)}%</span>
            </div>
            <div className="h-1.5 bg-surface-200 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${progress}%`,
                  background: progress === 100
                    ? 'linear-gradient(90deg,#10b981,#34d399)'
                    : 'linear-gradient(90deg,#5b73f2,#8b5cf6)',
                }}
              />
            </div>
          </div>
        )}

        {/* Footer: due date + actions */}
        <div className="flex items-center justify-between pl-6 pt-1">
          <div>
            {task.dueDate && due.label && (
              <span className={`tag-chip border text-xs ${due.color}`}>
                {due.icon} {due.label}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleEdit}
              className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-all"
              title="ویرایش"
            >
              <Edit3 size={13} />
            </button>
            <button
              onClick={handleDelete}
              className={`p-1.5 rounded-lg transition-all ${showDeleteConfirm
                  ? 'text-red-600 bg-red-100 animate-bounce-soft'
                  : 'text-slate-400 hover:text-red-500 hover:bg-red-50'
                }`}
              title={showDeleteConfirm ? 'کلیک کنید تا حذف شود' : 'حذف'}
            >
              {showDeleteConfirm ? <AlertCircle size={13} /> : <Trash2 size={13} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
