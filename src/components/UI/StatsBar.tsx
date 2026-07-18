import React from "react";
import { CheckCircle2, Clock, AlertTriangle, TrendingUp } from "lucide-react";
import { useStore, COLUMNS } from "../../store";
import { toPersianDigits } from "../../utils";

export const StatsBar: React.FC = () => {
  const { tasks } = useStore();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const validColumnIds = new Set(
    COLUMNS.map((column) => String(column.id).toLowerCase()),
  );

  const visibleTasks = tasks.filter((task) =>
    task.columnId
      ? validColumnIds.has(String(task.columnId).toLowerCase())
      : false,
  );

  const doneColumn = COLUMNS.find((column) => {
    const normalizedId = String(column.id).toLowerCase();
    const normalizedTitle = String((column as any).title ?? "").toLowerCase();

    return (
      normalizedId === "done" ||
      normalizedId === "completed" ||
      normalizedId === "complete" ||
      normalizedTitle === "done" ||
      normalizedTitle === "completed" ||
      normalizedTitle === "complete" ||
      normalizedTitle === "انجام شد"
    );
  });

  const doneColumnId = String(doneColumn?.id ?? "done").toLowerCase();

  const isDoneTask = (columnId: string) => {
    const normalizedId = String(columnId).toLowerCase();

    return (
      normalizedId === doneColumnId ||
      normalizedId === "done" ||
      normalizedId === "completed" ||
      normalizedId === "complete"
    );
  };

  const total = visibleTasks.length;
  const done = visibleTasks.filter((t) =>
    isDoneTask(String(t.columnId)),
  ).length;
  const inProg = visibleTasks.filter(
    (t) => String(t.columnId).toLowerCase() === "in-progress",
  ).length;

  const overdue = visibleTasks.filter((t) => {
    if (!t.dueDate || isDoneTask(String(t.columnId))) return false;
    const d = new Date(t.dueDate);
    d.setHours(0, 0, 0, 0);
    return d < today;
  }).length;

  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  const stats = [
    {
      icon: CheckCircle2,
      label: "انجام شده",
      value: done,
      color: "text-emerald-600",
      iconColor: "text-emerald-500",
      bg: "bg-emerald-50/50",
      ring: "ring-emerald-100",
      shadow: "shadow-emerald-500/5",
    },
    {
      icon: Clock,
      label: "در حال انجام",
      value: inProg,
      color: "text-amber-600",
      iconColor: "text-amber-500",
      bg: "bg-amber-50/50",
      ring: "ring-amber-100",
      shadow: "shadow-amber-500/5",
    },
    {
      icon: AlertTriangle,
      label: "تأخیر",
      value: overdue,
      color: "text-rose-600",
      iconColor: "text-rose-500",
      bg: "bg-rose-50/50",
      ring: "ring-rose-100",
      shadow: "shadow-rose-500/5",
    },
    {
      icon: TrendingUp,
      label: "پیشرفت کلی",
      value: `${pct}%`,
      color: "text-indigo-600",
      iconColor: "text-indigo-500",
      bg: "bg-indigo-50/50",
      ring: "ring-indigo-100",
      shadow: "shadow-indigo-500/5",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 px-1" dir="rtl">
      {stats.map((s, i) => (
        <div
          key={i}
          className={`
            relative overflow-hidden group
            bg-white/60 backdrop-blur-md
            rounded-2xl border border-slate-200/60 shadow-sm ${s.shadow}
            p-4 flex items-center gap-4
            transition-all duration-300 hover:shadow-md hover:-translate-y-1 hover:bg-white/80
            animate-in fade-in slide-in-from-bottom-2
          `}
          style={{ animationDelay: `${i * 100}ms`, animationFillMode: "both" }}
        >
          <div
            className={`
              flex-shrink-0 p-3 rounded-xl ${s.bg} ring-1 ${s.ring}
              transition-transform duration-300 group-hover:scale-110
            `}
          >
            <s.icon size={22} className={s.iconColor} />
          </div>

          <div className="flex flex-col">
            <span className="text-xs font-medium text-slate-500 mb-0.5">
              {s.label}
            </span>
            <span className={`text-xl font-bold tracking-tight ${s.color}`}>
              {toPersianDigits(s.value)}
            </span>
          </div>

          <div
            className={`absolute -right-2 -bottom-2 opacity-5 transition-transform duration-500 group-hover:scale-150 ${s.color}`}
          >
            <s.icon size={64} />
          </div>
        </div>
      ))}
    </div>
  );
};
