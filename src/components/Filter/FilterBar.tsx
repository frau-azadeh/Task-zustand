import React, { useState } from "react";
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
  const { filter, tags, setFilter, clearFilter } = useStore();
  const [open, setOpen] = useState(false);

  const hasActiveFilters =
    filter.priorities.length > 0 ||
    filter.tags.length > 0 ||
    filter.dueDateRange !== "all" ||
    filter.search !== "";

  const activeCount =
    filter.priorities.length +
    filter.tags.length +
    (filter.dueDateRange !== "all" ? 1 : 0);

  const togglePriority = (p: Priority) => {
    const current = filter.priorities;
    const next = current.includes(p)
      ? current.filter((x) => x !== p)
      : [...current, p];
    setFilter({ priorities: next });
  };

  const toggleTag = (id: string) => {
    const current = filter.tags;
    const next = current.includes(id)
      ? current.filter((x) => x !== id)
      : [...current, id];
    setFilter({ tags: next });
  };

  return (
    <div
      className="bg-white/70 backdrop-blur-xl rounded-2xl border border-slate-200/60 shadow-sm p-2 sm:p-3 transition-all duration-300"
      dir="rtl"
    >
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {/* جستجو (Search) */}
        <div className="relative flex-1 group">
          <Search
            size={18}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors"
          />
          <input
            type="text"
            placeholder="جستجوی وظایف..."
            value={filter.search}
            onChange={(e) => setFilter({ search: e.target.value })}
            className="w-full bg-slate-100/50 border-none focus:ring-2 focus:ring-indigo-500/20 rounded-xl pr-10 pl-10 h-11 text-sm font-medium transition-all"
          />
          {filter.search && (
            <button
              onClick={() => setFilter({ search: "" })}
              className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-rose-500 transition-colors"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* دکمه ضامن فیلتر (Filter Toggle) */}
          <button
            onClick={() => setOpen(!open)}
            className={`
              flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 h-11 rounded-xl border text-sm font-bold transition-all
              ${
                open || hasActiveFilters
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-200"
                  : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600 shadow-sm"
              }
            `}
          >
            <Filter size={16} />
            فیلترها
            {hasActiveFilters && (
              <span className="bg-white/20 text-white text-[10px] rounded-full min-w-[20px] h-5 flex items-center justify-center px-1 animate-in zoom-in">
                {activeCount}
              </span>
            )}
            <ChevronDown
              size={14}
              className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}
            />
          </button>

          {/* پاک کردن (Clear) */}
          {hasActiveFilters && (
            <button
              onClick={clearFilter}
              className="flex items-center justify-center gap-1.5 px-4 h-11 rounded-xl border border-rose-100 text-rose-600 bg-rose-50/50 text-sm font-bold hover:bg-rose-100 transition-all active:scale-95"
            >
              <X size={16} />
              <span className="hidden sm:inline">حذف فیلتر</span>
            </button>
          )}
        </div>
      </div>

      {/* پنل بازشونده فیلترها (Expanded Panel) */}
      {open && (
        <div className="mt-4 pt-4 border-t border-slate-100 animate-in slide-in-from-top-2 duration-300 ease-out">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* گروه اولویت */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-slate-500">
                <Flag size={14} />
                <span className="text-xs font-bold uppercase tracking-wider">
                  اولویت‌بندی
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {(["urgent", "high", "medium", "low"] as Priority[]).map(
                  (p) => {
                    const conf = PRIORITY_CONFIG[p];
                    const active = filter.priorities.includes(p);
                    return (
                      <button
                        key={p}
                        onClick={() => togglePriority(p)}
                        className={`
                        flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-bold transition-all
                        ${
                          active
                            ? `${conf.bg} ${conf.color} ${conf.border} ring-2 ring-indigo-500/10`
                            : "bg-white text-slate-500 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                        }
                      `}
                      >
                        <span className={`w-2 h-2 rounded-full ${conf.dot}`} />
                        {conf.label}
                      </button>
                    );
                  },
                )}
              </div>
            </div>

            {/* گروه تگ‌ها */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-slate-500">
                <Hash size={14} />
                <span className="text-xs font-bold uppercase tracking-wider">
                  برچسب‌ها
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => {
                  const active = filter.tags.includes(tag.id);
                  return (
                    <button
                      key={tag.id}
                      onClick={() => toggleTag(tag.id)}
                      className="px-3 py-1.5 rounded-lg border text-xs font-bold transition-all"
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
                  <span className="text-[10px] text-slate-400 italic">
                    تگی تعریف نشده است
                  </span>
                )}
              </div>
            </div>

            {/* گروه موعد تحویل */}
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
                    onClick={() =>
                      setFilter({ dueDateRange: opt.value as any })
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                      filter.dueDateRange === opt.value
                        ? "bg-indigo-50 text-indigo-700 border-indigo-200 ring-2 ring-indigo-500/10"
                        : "bg-white text-slate-500 border-slate-200 hover:border-indigo-300"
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
