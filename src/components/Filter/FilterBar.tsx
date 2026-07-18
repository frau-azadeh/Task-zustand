import React, { useMemo, useState } from "react";
import {
  Search,
  Filter,
  X,
  ChevronDown,
  Calendar,
  Hash,
  Flag,
} from "lucide-react";
import { useStore, PRIORITY_CONFIG } from "../../store";
import { Priority } from "../../types";

export const FilterBar: React.FC = () => {
  const filter = useStore((state) => state.filter);
  const tags = useStore((state) => state.tags);
  const setFilter = useStore((state) => state.setFilter);
  const clearFilter = useStore((state) => state.clearFilter);

  const [open, setOpen] = useState(false);

  const hasActiveFilters = useMemo(() => {
    return (
      (filter?.priorities?.length ?? 0) > 0 ||
      (filter?.tags?.length ?? 0) > 0 ||
      (filter?.dueDateRange ?? "all") !== "all" ||
      (filter?.search ?? "") !== ""
    );
  }, [filter]);

  const activeCount = useMemo(() => {
    return (
      (filter?.priorities?.length ?? 0) +
      (filter?.tags?.length ?? 0) +
      ((filter?.dueDateRange ?? "all") !== "all" ? 1 : 0)
    );
  }, [filter]);

  const togglePriority = (p: Priority) => {
    const current = filter?.priorities ?? [];
    const next = current.includes(p)
      ? current.filter((x) => x !== p)
      : [...current, p];

    setFilter({ priorities: next });
  };

  const toggleTag = (id: string) => {
    const current = filter?.tags ?? [];
    const next = current.includes(id)
      ? current.filter((x) => x !== id)
      : [...current, id];

    setFilter({ tags: next });
  };

  return (
    <div
      className="rounded-2xl border border-slate-200/60 bg-white/70 p-2 shadow-sm backdrop-blur-xl transition-all duration-300 sm:p-3"
      dir="rtl"
    >
      <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
        <div className="group relative flex-1">
          <Search
            size={18}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-indigo-500"
          />
          <input
            type="text"
            placeholder="جستجوی وظایف..."
            value={filter?.search ?? ""}
            onChange={(e) => setFilter({ search: e.target.value })}
            className="h-11 w-full rounded-xl border-none bg-slate-100/50 pr-10 pl-10 text-sm font-medium transition-all focus:ring-2 focus:ring-indigo-500/20"
          />
          {(filter?.search ?? "") && (
            <button
              onClick={() => setFilter({ search: "" })}
              className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 transition-colors hover:text-rose-500"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setOpen(!open)}
            className={`
              flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-bold transition-all sm:flex-none
              ${
                open || hasActiveFilters
                  ? "border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-200"
                  : "border-slate-200 bg-white text-slate-600 shadow-sm hover:border-indigo-300 hover:text-indigo-600"
              }
            `}
          >
            <Filter size={16} />
            فیلترها
            {hasActiveFilters && (
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white/20 px-1 text-[10px] text-white animate-in zoom-in">
                {activeCount}
              </span>
            )}
            <ChevronDown
              size={14}
              className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}
            />
          </button>

          {hasActiveFilters && (
            <button
              onClick={clearFilter}
              className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-rose-100 bg-rose-50/50 px-4 text-sm font-bold text-rose-600 transition-all hover:bg-rose-100 active:scale-95"
            >
              <X size={16} />
              <span className="hidden sm:inline">حذف فیلتر</span>
            </button>
          )}
        </div>
      </div>

      {open && (
        <div className="mt-4 animate-in slide-in-from-top-2 border-t border-slate-100 pt-4 duration-300 ease-out">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-slate-500">
                <Flag size={14} />
                <span className="text-xs font-bold uppercase tracking-wider">
                  اولویت‌بندی
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {(["urgent", "high", "medium", "low"] as Priority[]).map((p) => {
                  const conf = PRIORITY_CONFIG[p];
                  const active = (filter?.priorities ?? []).includes(p);

                  return (
                    <button
                      key={p}
                      onClick={() => togglePriority(p)}
                      className={`
                        flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-bold transition-all
                        ${
                          active
                            ? `${conf.bg} ${conf.color} ${conf.border} ring-2 ring-indigo-500/10`
                            : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50"
                        }
                      `}
                    >
                      <span className={`h-2 w-2 rounded-full ${conf.dot}`} />
                      {conf.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-slate-500">
                <Hash size={14} />
                <span className="text-xs font-bold uppercase tracking-wider">
                  برچسب‌ها
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => {
                  const active = (filter?.tags ?? []).includes(tag.id);

                  return (
                    <button
                      key={tag.id}
                      onClick={() => toggleTag(tag.id)}
                      className="rounded-lg border px-3 py-1.5 text-xs font-bold transition-all"
                      style={
                        active
                          ? {
                              backgroundColor: tag.color + "15",
                              color: tag.color,
                              borderColor: tag.color + "40",
                              boxShadow: `0 0 0 2px ${tag.color}10`,
                            }
                          : {
                              background: "white",
                              color: "#64748b",
                              borderColor: "#e2e8f0",
                            }
                      }
                    >
                      {tag.label}
                    </button>
                  );
                })}
                {tags.length === 0 && (
                  <span className="text-[10px] italic text-slate-400">
                    تگی تعریف نشده است
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-slate-500">
                <Calendar size={14} />
                <span className="text-xs font-bold uppercase tracking-wider">
                  زمان‌بندی
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { value: "all", label: "همه زمان‌ها" },
                  { value: "today", label: "امروز" },
                  { value: "week", label: "هفت روز آینده" },
                  { value: "overdue", label: "گذشته و تأخیری" },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setFilter({ dueDateRange: opt.value as any })}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-all ${
                      (filter?.dueDateRange ?? "all") === opt.value
                        ? "border-indigo-200 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-500/10"
                        : "border-slate-200 bg-white text-slate-500 hover:border-indigo-300"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
