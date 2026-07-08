import React, { useEffect, useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Tag,
  CheckSquare,
  Trash2,
  Edit3,
  GripVertical,
  AlertCircle,
} from "lucide-react";
import { Task } from "../../types";
import { useStore, PRIORITY_CONFIG } from "../../store";
import { formatDueDate } from "../../utils";

interface Props {
  task: Task;
  onEdit: (task: Task) => void;
}

export const TaskCard: React.FC<Props> = ({ task, onEdit }) => {
  const { tags: allTags, deleteTask } = useStore();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  useEffect(() => {
    if (!showDeleteConfirm) return;
    const timer = setTimeout(() => setShowDeleteConfirm(false), 2500);
    return () => clearTimeout(timer);
  }, [showDeleteConfirm]);

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const due = formatDueDate(task.dueDate);
  const pConf = PRIORITY_CONFIG[task.priority];
  const taskTags = allTags.filter((t) => task.tags.includes(t.id));
  const checkedCount = task.checklist.filter((c) => c.done).length;
  const totalCount = task.checklist.length;
  const progress = totalCount > 0 ? (checkedCount / totalCount) * 100 : 0;

  const priorityStripe =
    task.priority === "urgent"
      ? "from-red-500 to-rose-500"
      : task.priority === "high"
        ? "from-orange-500 to-amber-500"
        : task.priority === "medium"
          ? "from-yellow-400 to-amber-400"
          : "from-slate-400 to-slate-300";

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (showDeleteConfirm) {
      deleteTask(task.id);
      return;
    }
    setShowDeleteConfirm(true);
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(task);
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      dir="rtl"
      onClick={() => onEdit(task)}
      className={`
        relative overflow-hidden rounded-2xl border
        border-slate-200/70 bg-white/90 backdrop-blur-sm
        shadow-[0_8px_30px_rgba(15,23,42,0.06)]
        transition-all duration-300 ease-out
        select-none cursor-pointer group
        hover:-translate-y-0.5 hover:shadow-[0_12px_40px_rgba(15,23,42,0.10)]
        active:scale-[0.995]
        ${isDragging ? "z-50 rotate-1 scale-[1.02] ring-2 ring-indigo-300 shadow-2xl" : ""}
      `}
    >
      {/* Priority accent */}
      <div
        className={`absolute inset-y-0 right-0 w-1.5 bg-gradient-to-b ${priorityStripe}`}
      />

      {/* subtle glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white/60 to-transparent" />

      <div className="p-4 sm:p-4 pr-5">
        {/* Header */}
        <div className="flex items-start gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3
                className={`text-[14px] sm:text-[15px] font-semibold leading-6 text-slate-800 break-words pr-1 ${
                  task.columnId === "done" ? "line-through text-slate-400" : ""
                }`}
              >
                {task.title}
              </h3>

              <span
                className={`
                  inline-flex items-center gap-1 rounded-full border px-2 py-1
                  text-[10px] sm:text-[11px] font-medium whitespace-nowrap
                  ${pConf.bg} ${pConf.color} ${pConf.border}
                `}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${pConf.dot}`} />
                {pConf.label}
              </span>
            </div>

            {task.description && (
              <p className="mt-1.5 text-xs leading-5 text-slate-500 line-clamp-2 sm:line-clamp-3">
                {task.description}
              </p>
            )}
          </div>

          {/* Drag handle */}
          <button
            {...attributes}
            {...listeners}
            onClick={(e) => e.stopPropagation()}
            className="
              flex-shrink-0 rounded-xl p-2
              text-slate-400 hover:text-slate-600
              hover:bg-slate-100/80 active:scale-95
              transition-all cursor-grab active:cursor-grabbing
              opacity-100 sm:opacity-0 sm:group-hover:opacity-100
            "
            aria-label="جابجایی کارت"
            title="جابجایی"
          >
            <GripVertical size={16} />
          </button>
        </div>

        {/* Tags */}
        {taskTags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {taskTags.map((tag) => (
              <span
                key={tag.id}
                className="inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-medium"
                style={{
                  backgroundColor: `${tag.color}14`,
                  color: tag.color,
                  borderColor: `${tag.color}33`,
                }}
              >
                <Tag size={10} />
                <span className="truncate max-w-[90px] sm:max-w-[120px]">
                  {tag.label}
                </span>
              </span>
            ))}
          </div>
        )}

        {/* Checklist */}
        {totalCount > 0 && (
          <div className="mt-4 rounded-xl bg-slate-50/80 border border-slate-100 p-2.5">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="flex items-center gap-1 text-slate-500">
                <CheckSquare size={12} />
                {checkedCount} از {totalCount} انجام شده
              </span>
              <span className="font-medium text-slate-600">
                {Math.round(progress)}%
              </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${progress}%`,
                  background:
                    progress === 100
                      ? "linear-gradient(90deg,#10b981,#34d399)"
                      : "linear-gradient(90deg,#6366f1,#8b5cf6)",
                }}
              />
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-4 flex items-center justify-between gap-2">
          <div className="min-w-0">
            {task.dueDate && due.label && (
              <span
                className={`
                  inline-flex items-center gap-1 rounded-full border
                  px-2.5 py-1 text-[11px] font-medium
                  ${due.color}
                `}
              >
                {due.icon}
                <span className="truncate">{due.label}</span>
              </span>
            )}
          </div>

          {/* actions */}
          <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleEdit}
              className="
                rounded-xl p-2 text-slate-500 transition-all
                hover:bg-indigo-50 hover:text-indigo-600
                active:scale-95
              "
              title="ویرایش"
              aria-label="ویرایش"
            >
              <Edit3 size={15} />
            </button>

            <button
              onClick={handleDelete}
              className={`
                rounded-xl p-2 transition-all active:scale-95
                ${
                  showDeleteConfirm
                    ? "bg-red-100 text-red-600 ring-1 ring-red-200"
                    : "text-slate-500 hover:bg-red-50 hover:text-red-600"
                }
              `}
              title={showDeleteConfirm ? "برای حذف دوباره بزنید" : "حذف"}
              aria-label={showDeleteConfirm ? "تأیید حذف" : "حذف"}
            >
              {showDeleteConfirm ? (
                <AlertCircle size={15} />
              ) : (
                <Trash2 size={15} />
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
