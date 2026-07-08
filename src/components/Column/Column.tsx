import React from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { ArrowDown, Plus } from "lucide-react";
import { ColumnId, Task } from "../../types";
import { TaskCard } from "../Card/TaskCard";
import { toPersianDigits } from "../../utils"; // اضافه شدن تابع مبدل اعداد فارسی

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
  onEditTask: (task: Task) => void;
  onAddTask: (columnId: ColumnId) => void;
}

export const Column: React.FC<Props> = ({
  column,
  tasks,
  onEditTask,
  onAddTask,
}) => {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  const taskIds = tasks.map((t) => t.id);

  // تبدیل رنگ هگزادسیمال ستون به نسخه آلفا (شفافیت بالا) برای پس‌زمینه دراپ زون
  const bgOpacityColor = `${column.color}10`; // ~6% opacity

  return (
    <div
      className="flex flex-col w-full min-w-0 md:min-w-[320px] max-w-full animate-in fade-in slide-in-from-bottom-3 duration-300"
      style={{
        animationDelay:
          column.id === "todo"
            ? "0ms"
            : column.id === "in-progress"
              ? "75ms"
              : "150ms",
        animationFillMode: "both",
      }}
    >
      {/* هدر ستون */}
      <div className="bg-white/70 backdrop-blur-md rounded-2xl border border-slate-200/60 shadow-sm mb-3.5 overflow-hidden transition-all duration-300">
        {/* نوار رنگی بالای کارت هدر با گرادینت */}
        <div
          className="h-1.5 w-full"
          style={{
            background: `linear-gradient(90deg, ${column.color}, ${column.accent || column.color})`,
          }}
        />

        <div
          className="px-4 py-3.5 flex items-center justify-between"
          dir="rtl"
        >
          <div className="flex items-center gap-3">
            <span className="text-xl p-1.5 bg-slate-100 rounded-xl leading-none">
              {column.icon}
            </span>
            <div className="flex flex-col">
              <h2 className="text-sm font-extrabold text-slate-800 tracking-tight">
                {column.title}
              </h2>
              {/* فارسی‌سازی تعداد وظایف در زیر عنوان ستون */}
              <span className="text-[11px] font-semibold text-slate-400 mt-0.5">
                {toPersianDigits(tasks.length)} وظیفه
              </span>
            </div>
          </div>

          {/* بخش دکمه پلاس و نشانگر تعداد */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => onAddTask(column.id)}
              className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-all duration-200"
              title="افزودن وظیفه جدید"
            >
              <Plus size={16} />
            </button>
            {/* فارسی‌سازی تعداد داخل دایره رنگی */}
            <span
              className="text-xs font-bold px-2.5 py-0.5 rounded-full text-white shadow-sm transition-all"
              style={{ backgroundColor: column.color }}
            >
              {toPersianDigits(tasks.length)}
            </span>
          </div>
        </div>
      </div>

      {/* محل رها کردن کارت‌ها (Droppable area) */}
      <div
        ref={setNodeRef}
        className={`
          flex-1 rounded-2xl p-2.5 min-h-[300px] transition-all duration-300
          border-2 border-dashed flex flex-col gap-2.5
          ${
            isOver
              ? "border-indigo-400/80 bg-indigo-50/40 shadow-[0_8px_20px_rgba(99,102,241,0.06)]"
              : "border-slate-200 bg-slate-50/50"
          }
        `}
        style={{
          borderColor: isOver ? column.color : undefined,
          backgroundColor: isOver ? bgOpacityColor : undefined,
        }}
      >
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-3">
            {tasks.map((task) => (
              <TaskCard key={task.id} task={task} onEdit={onEditTask} />
            ))}
          </div>
        </SortableContext>

        {/* حالت ستون خالی */}
        {tasks.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center py-12 text-slate-400/80 border border-slate-200/40 rounded-xl bg-white/40">
            {isOver ? (
              <div className="flex flex-col items-center animate-bounce">
                <ArrowDown
                  size={32}
                  className="opacity-80 mb-2"
                  style={{ color: column.color }}
                />
                <p
                  className="text-xs font-bold"
                  style={{ color: column.color }}
                >
                  کارت را رها کنید
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center transition-all duration-300">
                <div className="text-3xl mb-3 opacity-30 select-none grayscale-[30%]">
                  {column.icon}
                </div>
                <p className="text-xs font-semibold">تسکی در این ستون نیست</p>
                <p className="text-[10px] text-slate-400 mt-1">
                  می‌توانید وظیفه‌ای را به اینجا بکشید
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
