import {
  format,
  isToday,
  isTomorrow,
  isPast,
  differenceInDays,
} from "date-fns";

export function formatDueDate(iso: string | null): {
  label: string;
  color: string;
  icon: string;
} {
  if (!iso) return { label: "", color: "", icon: "" };

  const date = new Date(iso);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);

  if (isPast(date) && !isToday(date)) {
    const days = Math.abs(differenceInDays(date, now));
    return {
      label: `${days} روز گذشته`,
      color: "text-red-600 bg-red-50 border-red-200",
      icon: "⚠️",
    };
  }
  if (isToday(date))
    return {
      label: "امروز",
      color: "text-amber-600 bg-amber-50 border-amber-200",
      icon: "🔔",
    };
  if (isTomorrow(date))
    return {
      label: "فردا",
      color: "text-orange-600 bg-orange-50 border-orange-200",
      icon: "⏰",
    };

  const days = differenceInDays(date, now);
  if (days <= 7)
    return {
      label: `${days} روز دیگر`,
      color: "text-blue-600 bg-blue-50 border-blue-200",
      icon: "📅",
    };

  return {
    label: format(new Date(iso), "dd/MM/yyyy"),
    color: "text-slate-500 bg-slate-50 border-slate-200",
    icon: "📅",
  };
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 9);
}

export const TAG_COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#ec4899",
  "#f59e0b",
  "#10b981",
  "#ef4444",
  "#3b82f6",
  "#14b8a6",
  "#f97316",
  "#84cc16",
];
