import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Plus,
  Check,
  Calendar,
  Tag,
  Save,
  Layers,
  ListTodo,
  Link as LinkIcon,
  Paperclip,
  FileText,
  Download,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import { Task, Priority, ColumnId, ChecklistItem } from "../../types";
import { useStore, PRIORITY_CONFIG, COLUMNS } from "../../store";
import { generateId, TAG_COLORS, toPersianDigits } from "../../utils";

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
  const { tags: allTags, addTask, updateTask, deleteTask, addTag } = useStore();

  const [form, setForm] = useState({
    title: task?.title ?? "",
    description: task?.description ?? "",
    priority: (task?.priority ?? "medium") as Priority,
    columnId: (task?.columnId ?? defaultColumn) as ColumnId,
    dueDate: task?.dueDate ? new Date(task.dueDate) : null,
    tags: task?.tags ?? ([] as string[]),
    checklist: task?.checklist ?? ([] as ChecklistItem[]),
    projectLink: task?.projectLink ?? "",
    attachments: task?.attachments ?? ([] as any[]),
  });

  const [newCheckItem, setNewCheckItem] = useState("");
  const [newTagLabel, setNewTagLabel] = useState("");
  const [newTagColor, setNewTagColor] = useState(TAG_COLORS[0]);
  const [showTagCreate, setShowTagCreate] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const titleRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const handleDeleteTask = () => {
    if (task) {
      deleteTask(task.id);
      onClose();
    }
  };

  // مدیریت فایل‌ها
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert("حجم فایل نباید بیشتر از ۲ مگابایت باشد");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const newFile = {
        id: generateId(),
        name: file.name,
        size: (file.size / 1024).toFixed(1) + " KB",
        type: file.type,
        data: reader.result as string,
      };
      setForm((f) => ({ ...f, attachments: [...f.attachments, newFile] }));
    };
    reader.readAsDataURL(file);
  };

  const removeAttachment = (id: string) => {
    setForm((f) => ({
      ...f,
      attachments: f.attachments.filter((a) => a.id !== id),
    }));
  };

  const downloadFile = (file: any) => {
    const link = document.createElement("a");
    link.href = file.data;
    link.download = file.name;
    link.click();
  };

  // مدیریت تگ‌ها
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

  // مدیریت چک‌لیست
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

  const removeCheckItem = (id: string) => {
    setForm((f) => ({
      ...f,
      checklist: f.checklist.filter((c) => c.id !== id),
    }));
  };

  const completedCount = form.checklist.filter((c) => c.done).length;
  const totalCount = form.checklist.length;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[6px] animate-in fade-in duration-200"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="bg-white/95 backdrop-blur-xl rounded-3xl border border-slate-200/50 shadow-2xl w-full max-w-xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]"
        dir="rtl"
      >
        {/* هدر */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse" />
            <h2 className="text-sm font-extrabold text-slate-800">
              {task ? "ویرایش وظیفه" : "وظیفه جدید"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* بدنه */}
        <div className="px-6 py-5 space-y-6 overflow-y-auto flex-1 custom-scrollbar text-right">
          {/* عنوان */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-500">
              عنوان وظیفه
            </label>
            <input
              ref={titleRef}
              type="text"
              className={`w-full bg-slate-50 border-0 focus:ring-2 focus:ring-indigo-500/20 rounded-2xl px-4 h-11 text-sm font-medium transition-all ${errors.title ? "ring-2 ring-rose-500/20 bg-rose-50/20" : ""}`}
              placeholder="مثلاً: تهیه پروپوزال فنی..."
              value={form.title}
              onChange={(e) =>
                setForm((f) => ({ ...f, title: e.target.value }))
              }
            />
          </div>

          {/* لینک پروژه */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <LinkIcon size={13} className="text-slate-400" /> لینک پروژه /
              مرجع
            </label>
            <input
              type="url"
              dir="ltr"
              className="w-full bg-slate-50 border-0 focus:ring-2 focus:ring-indigo-500/20 rounded-2xl px-4 h-11 text-sm font-medium text-indigo-600 placeholder:text-right"
              placeholder="https://example.com"
              value={form.projectLink}
              onChange={(e) =>
                setForm((f) => ({ ...f, projectLink: e.target.value }))
              }
            />
          </div>

          {/* فایل‌های ضمیمه */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <Paperclip size={13} className="text-slate-400" /> ضمیمه فایل
            </label>
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              onChange={handleFileUpload}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-slate-200 rounded-2xl py-3 hover:bg-slate-50 hover:border-indigo-300 transition-all text-slate-500"
            >
              <Plus size={16} />{" "}
              <span className="text-xs font-bold">
                انتخاب فایل (حداکثر ۲ مگابایت)
              </span>
            </button>
            <div className="grid grid-cols-1 gap-2">
              {form.attachments.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100"
                >
                  <div className="p-2 bg-white rounded-lg text-indigo-500 shadow-sm">
                    <FileText size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-700 truncate">
                      {file.name}
                    </p>
                    <p className="text-[10px] text-slate-400 font-medium">
                      {toPersianDigits(file.size)}
                    </p>
                  </div>
                  <button
                    onClick={() => downloadFile(file)}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 transition-colors"
                  >
                    <Download size={16} />
                  </button>
                  <button
                    onClick={() => removeAttachment(file.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* برچسب‌ها */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <Tag size={13} className="text-slate-400" /> برچسب‌ها
            </label>
            <div className="flex flex-wrap gap-1.5">
              {allTags.map((tag) => (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => toggleTag(tag.id)}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-bold transition-all"
                  style={
                    form.tags.includes(tag.id)
                      ? {
                          backgroundColor: tag.color + "15",
                          color: tag.color,
                          borderColor: tag.color + "40",
                        }
                      : {
                          background: "white",
                          color: "#64748b",
                          borderColor: "#e2e8f0",
                        }
                  }
                >
                  {form.tags.includes(tag.id) && <Check size={11} />}{" "}
                  {tag.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowTagCreate(!showTagCreate)}
                className="px-3 py-1.5 rounded-lg border border-dashed border-indigo-300 text-indigo-600 text-xs font-bold hover:bg-indigo-50 transition-colors"
              >
                <Plus size={12} /> جدید
              </button>
            </div>
            {showTagCreate && (
              <div className="flex gap-2 bg-slate-50 p-2 rounded-xl border animate-in slide-in-from-top-2">
                <input
                  type="text"
                  className="flex-1 bg-white border rounded-lg px-3 h-8 text-xs font-medium"
                  placeholder="نام تگ..."
                  value={newTagLabel}
                  onChange={(e) => setNewTagLabel(e.target.value)}
                />
                <div className="flex gap-1 items-center">
                  {TAG_COLORS.slice(0, 4).map((c) => (
                    <button
                      key={c}
                      onClick={() => setNewTagColor(c)}
                      className={`w-4 h-4 rounded-full border transition-all ${newTagColor === c ? "ring-2 ring-indigo-500 scale-110" : ""}`}
                      style={{ background: c }}
                    />
                  ))}
                </div>
                <button
                  onClick={handleCreateTag}
                  className="bg-indigo-600 text-white px-3 h-8 rounded-lg text-xs font-bold hover:bg-indigo-700 transition-colors"
                >
                  ثبت
                </button>
              </div>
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
              placeholder="جزئیات وظیفه..."
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
            />
          </div>

          {/* اولویت و انتقال ستون */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-500 flex items-center gap-1.5">
                <Layers size={13} className="text-slate-400" /> اولویت
              </label>
              <div className="flex gap-1.5 flex-wrap">
                {(["low", "medium", "high", "urgent"] as Priority[]).map(
                  (p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, priority: p }))}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-all ${form.priority === p ? `${PRIORITY_CONFIG[p].bg} ${PRIORITY_CONFIG[p].color} border-indigo-200 ring-2 ring-indigo-500/10` : "bg-white text-slate-500 border-slate-200"}`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${PRIORITY_CONFIG[p].dot}`}
                      />{" "}
                      {PRIORITY_CONFIG[p].label}
                    </button>
                  ),
                )}
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-500">
                انتقال به ستون
              </label>
              <select
                className="w-full bg-slate-50 border-0 focus:ring-2 focus:ring-indigo-500/20 rounded-2xl px-4 h-11 text-sm font-bold text-slate-700"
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

          {/* موعد تحویل */}
          <div className="space-y-1.5 flex flex-col">
            <label className="block text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <Calendar size={13} className="text-slate-400" /> موعد تحویل
            </label>
            <DatePicker
              value={form.dueDate}
              onChange={(date: any) =>
                setForm((f) => ({ ...f, dueDate: date ? date.toDate() : null }))
              }
              calendar={persian}
              locale={persian_fa}
              calendarPosition="bottom-right"
              inputClass="w-full bg-slate-50 border-0 focus:ring-2 focus:ring-indigo-500/20 rounded-2xl px-4 h-11 text-sm font-medium"
              placeholder="انتخاب زمان..."
              containerClassName="w-full"
            />
          </div>

          {/* چک‌لیست حرفه‌ای با قابلیت حذف آیتم */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <ListTodo size={13} className="text-slate-400" /> چک‌لیست
            </label>
            {form.checklist.length > 0 && (
              <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-3.5 space-y-3 text-right">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400">
                    میزان پیشرفت:
                  </span>
                  <span className="text-[10px] font-extrabold text-indigo-600">
                    {toPersianDigits(Math.round(progress))}% ({toPersianDigits(completedCount)} از {toPersianDigits(totalCount)})
                  </span>
                </div>
                <div className="h-1.5 bg-slate-200/70 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 transition-all duration-500 rounded-full"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="space-y-2 max-h-[160px] overflow-y-auto custom-scrollbar pr-1">
                  {form.checklist.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-2.5 group">
                      <div className="flex items-center gap-2.5 flex-1 min-w-0">
                        <button
                          type="button"
                          onClick={() => toggleCheck(item.id)}
                          className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${item.done ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-300 bg-white hover:border-indigo-400"}`}
                        >
                          {item.done && <Check size={12} strokeWidth={3} />}
                        </button>
                        <span
                          className={`text-xs font-semibold truncate flex-1 ${item.done ? "line-through text-slate-400" : "text-slate-700"}`}
                        >
                          {item.text}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeCheckItem(item.id)}
                        className="p-1 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all rounded-md hover:bg-rose-50"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="flex gap-2">
              <input
                type="text"
                className="flex-1 bg-slate-50 border-0 focus:ring-2 focus:ring-indigo-500/20 rounded-xl px-3.5 h-9 text-xs font-semibold"
                placeholder="آیتم جدید..."
                value={newCheckItem}
                onChange={(e) => setNewCheckItem(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addCheckItem()}
              />
              <button
                type="button"
                onClick={addCheckItem}
                className="bg-indigo-600 text-white rounded-xl px-3.5 h-9 hover:bg-indigo-700 active:scale-95 transition-all flex items-center justify-center"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* فوتر به همراه سیستم حذف کار */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex flex-col gap-3">
          {showDeleteConfirm ? (
            <div className="flex items-center justify-between bg-rose-50 border border-rose-100 rounded-2xl p-3 animate-in slide-in-from-bottom-2">
              <div className="flex items-center gap-2 text-rose-700">
                <AlertTriangle size={16} />
                <span className="text-xs font-bold">آیا از حذف این وظیفه مطمئن هستید؟</span>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-3 py-1.5 bg-white border border-slate-200 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-50 transition-colors"
                >
                  انصراف
                </button>
                <button
                  type="button"
                  onClick={handleDeleteTask}
                  className="px-3 py-1.5 bg-rose-600 text-white rounded-lg text-xs font-bold hover:bg-rose-700 transition-colors"
                >
                  بله، حذف شود
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-row items-center justify-between w-full">
              {/* بخش دکمه حذف وظیفه (فقط در حالت ویرایش) */}
              <div>
                {task && (
                  <button
                    type="button"
                    onClick={() => setShowDeleteConfirm(true)}
                    className="flex items-center gap-1.5 px-4 h-10 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-all"
                  >
                    <Trash2 size={14} /> حذف وظیفه
                  </button>
                )}
              </div>

              {/* دکمه‌های کنترل فرم */}
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 h-10 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-200/50 transition-all"
                >
                  انصراف
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="flex items-center gap-2 text-xs font-bold text-white px-5 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 shadow-md active:scale-95 transition-all"
                >
                  <Save size={14} /> {task ? "ذخیره تغییرات" : "ایجاد کار جدید"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
