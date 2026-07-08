import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Plus,
  Check,
  Calendar,
  Tag,
  AlertCircle,
  Save,
  Layers,
  ListTodo,
} from "lucide-react";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import { Task, Priority, ColumnId, ChecklistItem } from "../../types";
import { useStore, PRIORITY_CONFIG, COLUMNS } from "../../store";
import { generateId, TAG_COLORS } from "../../utils";

interface Props {
  task?: Task | null;
  defaultColumn?: ColumnId;
  onClose: () => void;
}

export const TaskModal: React.FC<Props> = ({
  task,
  defaultColumn = "todo",
  onClose,
}) => {
  const { tags: allTags, addTask, updateTask, addTag } = useStore();

  const [form, setForm] = useState({
    title: task?.title ?? "",
    description: task?.description ?? "",
    priority: (task?.priority ?? "medium") as Priority,
    columnId: (task?.columnId ?? defaultColumn) as ColumnId,
    dueDate: task?.dueDate ? new Date(task.dueDate) : null,
    tags: task?.tags ?? ([] as string[]),
    checklist: task?.checklist ?? ([] as ChecklistItem[]),
  });

  const [newCheckItem, setNewCheckItem] = useState("");
  const [newTagLabel, setNewTagLabel] = useState("");
  const [newTagColor, setNewTagColor] = useState(TAG_COLORS[0]);
  const [showTagCreate, setShowTagCreate] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = "وارد کردن عنوان وظیفه الزامی است";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const payload = {
      ...form,
      dueDate: form.dueDate ? form.dueDate.toISOString() : null,
    };
    if (task) {
      updateTask(task.id, payload);
    } else {
      addTask(payload);
    }
    onClose();
  };

  const addCheckItem = () => {
    if (!newCheckItem.trim()) return;
    setForm((f) => ({
      ...f,
      checklist: [
        ...f.checklist,
        { id: generateId(), text: newCheckItem.trim(), done: false },
      ],
    }));
    setNewCheckItem("");
  };

  const toggleCheck = (id: string) => {
    setForm((f) => ({
      ...f,
      checklist: f.checklist.map((c) =>
        c.id === id ? { ...c, done: !c.done } : c,
      ),
    }));
  };

  const removeCheck = (id: string) => {
    setForm((f) => ({
      ...f,
      checklist: f.checklist.filter((c) => c.id !== id),
    }));
  };

  const toggleTag = (id: string) => {
    setForm((f) => ({
      ...f,
      tags: f.tags.includes(id)
        ? f.tags.filter((t) => t !== id)
        : [...f.tags, id],
    }));
  };

  const handleCreateTag = () => {
    if (!newTagLabel.trim()) return;
    addTag({ label: newTagLabel.trim(), color: newTagColor });
    setNewTagLabel("");
    setShowTagCreate(false);
  };

  const progress =
    form.checklist.length > 0
      ? (form.checklist.filter((c) => c.done).length / form.checklist.length) *
        100
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[6px] animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="bg-white/95 backdrop-blur-xl rounded-3xl border border-slate-200/50 shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]"
        dir="rtl"
      >
        {/* هدر مودال */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse" />
            <h2 className="text-sm font-extrabold text-slate-800">
              {task ? "ویرایش اطلاعات وظیفه" : "تعریف وظیفه جدید"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-all"
          >
            <X size={18} />
          </button>
        </div>

        {/* بدنه اسکرول‌شونده */}
        <div className="px-6 py-5 space-y-5 overflow-y-auto flex-1 custom-scrollbar">
          {/* عنوان */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-500">
              عنوان وظیفه <span className="text-rose-500">*</span>
            </label>
            <input
              ref={titleRef}
              type="text"
              className={`w-full bg-slate-50 border-0 focus:ring-2 focus:ring-indigo-500/20 rounded-2xl px-4 h-11 text-sm font-medium transition-all ${
                errors.title ? "ring-2 ring-rose-500/20 bg-rose-50/20" : ""
              }`}
              placeholder="مثلاً: طراحی دکمه‌های کامپوننت هدر..."
              value={form.title}
              onChange={(e) =>
                setForm((f) => ({ ...f, title: e.target.value }))
              }
            />
            {errors.title && (
              <p className="text-[11px] text-rose-500 mt-1 flex items-center gap-1.5">
                <AlertCircle size={12} /> {errors.title}
              </p>
            )}
          </div>

          {/* توضیحات */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-500">
              توضیحات تکمیلی
            </label>
            <textarea
              className="w-full bg-slate-50 border-0 focus:ring-2 focus:ring-indigo-500/20 rounded-2xl p-3.5 text-sm font-medium transition-all resize-none"
              rows={3}
              placeholder="جزئیات این وظیفه را یادداشت کنید..."
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
            />
          </div>

          {/* اولویت و ستون */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-500 flex items-center gap-1.5">
                <Layers size={13} className="text-slate-400" /> اولویت
              </label>
              <div className="flex gap-1.5 flex-wrap">
                {(["low", "medium", "high", "urgent"] as Priority[]).map(
                  (p) => {
                    const c = PRIORITY_CONFIG[p];
                    const active = form.priority === p;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, priority: p }))}
                        className={`
                        flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-all
                        ${
                          active
                            ? `${c.bg} ${c.color} ${c.border} ring-2 ring-indigo-500/10`
                            : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                        }
                      `}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
                        {c.label}
                      </button>
                    );
                  },
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-500">
                انتقال به ستون
              </label>
              <select
                className="w-full bg-slate-50 border-0 focus:ring-2 focus:ring-indigo-500/20 rounded-2xl px-4 h-11 text-sm font-bold text-slate-700 transition-all"
                value={form.columnId}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    columnId: e.target.value as ColumnId,
                  }))
                }
              >
                {COLUMNS.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.icon} &nbsp; {col.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* موعد تحویل با تقویم فارسی */}
          <div className="space-y-1.5 flex flex-col">
            <label className="block text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <Calendar size={13} className="text-slate-400" /> موعد تحویل
              (شمسی)
            </label>
            <DatePicker
              value={form.dueDate}
              onChange={(date: any) =>
                setForm((f) => ({ ...f, dueDate: date ? date.toDate() : null }))
              }
              calendar={persian}
              locale={persian_fa}
              calendarPosition="bottom-right"
              inputClass="w-full bg-slate-50 border-0 focus:ring-2 focus:ring-indigo-500/20 rounded-2xl px-4 h-11 text-sm font-medium transition-all text-slate-700 cursor-pointer"
              placeholder="انتخاب زمان موعد..."
              containerClassName="w-full"
            />
          </div>

          {/* تگ‌ها */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <Tag size={13} className="text-slate-400" /> برچسب‌ها
            </label>
            <div className="flex flex-wrap gap-1.5">
              {allTags.map((tag) => {
                const active = form.tags.includes(tag.id);
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => toggleTag(tag.id)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-bold transition-all"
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
                    {active && <Check size={11} />}
                    {tag.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setShowTagCreate(!showTagCreate)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-dashed border-indigo-300 text-indigo-600 hover:bg-indigo-50/50 text-xs font-bold transition-all"
              >
                <Plus size={12} /> برچسب جدید
              </button>
            </div>

            {showTagCreate && (
              <div className="flex flex-col sm:flex-row items-center gap-2 bg-slate-50 rounded-2xl p-3 border border-slate-100 animate-in slide-in-from-top-2 duration-200">
                <input
                  type="text"
                  className="w-full sm:flex-1 bg-white border border-slate-200 focus:ring-2 focus:ring-indigo-500/20 rounded-xl px-3 h-9 text-xs font-semibold"
                  placeholder="نام تگ جدید..."
                  value={newTagLabel}
                  onChange={(e) => setNewTagLabel(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleCreateTag();
                  }}
                />
                <div className="flex gap-1.5 my-2 sm:my-0">
                  {TAG_COLORS.slice(0, 6).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewTagColor(c)}
                      className="w-5 h-5 rounded-full transition-transform hover:scale-110 border-2"
                      style={{
                        background: c,
                        borderColor:
                          newTagColor === c ? "#4f46e5" : "transparent",
                      }}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleCreateTag}
                  className="w-full sm:w-auto bg-indigo-600 text-white hover:bg-indigo-700 text-xs font-bold px-4 h-9 rounded-xl transition-all"
                >
                  ثبت
                </button>
              </div>
            )}
          </div>

          {/* چک‌لیست */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <ListTodo size={13} className="text-slate-400" /> چک‌لیست وظایف
              کوچک
              {form.checklist.length > 0 && (
                <span className="text-[10px] text-slate-400 font-normal mr-auto">
                  {form.checklist.filter((c) => c.done).length} از{" "}
                  {form.checklist.length} تکمیل شده
                </span>
              )}
            </label>

            {form.checklist.length > 0 && (
              <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-3.5 space-y-3">
                {/* نوار پیشرفت (Progress Bar) */}
                <div className="space-y-1">
                  <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-l from-indigo-500 to-violet-500 transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
                {/* لیست آیتم‌ها */}
                <div className="space-y-2">
                  {form.checklist.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-2.5 group"
                    >
                      <button
                        type="button"
                        onClick={() => toggleCheck(item.id)}
                        className={`w-5 h-5 rounded-md border flex items-center justify-center flex-shrink-0 transition-all ${
                          item.done
                            ? "bg-indigo-600 border-indigo-600 text-white"
                            : "border-slate-300 bg-white hover:border-indigo-400"
                        }`}
                      >
                        {item.done && <Check size={12} strokeWidth={3} />}
                      </button>
                      <span
                        className={`text-xs font-semibold flex-1 ${item.done ? "line-through text-slate-400" : "text-slate-700"}`}
                      >
                        {item.text}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeCheck(item.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-500 transition-all rounded-lg hover:bg-rose-50"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ورودی آیتم جدید */}
            <div className="flex gap-2">
              <input
                type="text"
                className="flex-1 bg-slate-50 border-0 focus:ring-2 focus:ring-indigo-500/20 rounded-xl px-3.5 h-9 text-xs font-semibold"
                placeholder="یک وظیفه کوچک به چک‌لیست اضافه کنید..."
                value={newCheckItem}
                onChange={(e) => setNewCheckItem(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") addCheckItem();
                }}
              />
              <button
                type="button"
                onClick={addCheckItem}
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-3.5 h-9 flex items-center justify-center transition-all active:scale-95 shadow-sm shadow-indigo-100"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* فوتر (دکمه‌ها کاملاً راست‌چین و منظم) */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex flex-row items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 h-10 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-200/50 transition-all"
          >
            انصراف
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            className="flex items-center gap-2 text-xs font-bold text-white px-5 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200 transition-all active:scale-95"
          >
            <Save size={14} />
            {task ? "ذخیره تغییرات" : "ایجاد کار جدید"}
          </button>
        </div>
      </div>
    </div>
  );
};
