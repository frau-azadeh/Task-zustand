import React, { useEffect, useRef, useState } from "react";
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
import { toast } from "react-toastify";
import { Task, Priority, ColumnId, ChecklistItem } from "../../types";
import { useStore, PRIORITY_CONFIG, COLUMNS } from "../../store";
import { generateId, TAG_COLORS, toPersianDigits } from "../../utils";
import { supabase } from "../../utils/supabase";

interface Props {
  task?: Task | null;
  defaultColumn?: ColumnId;
  onClose: () => void;
}

type AttachmentItem = {
  id: string;
  name: string;
  size: string;
  type: string;
  data: string;
};

type ExtendedChecklistItem = ChecklistItem & {
  startDate?: string | null;
  endDate?: string | null;
};

const toJsDate = (value?: string | null) => {
  if (!value) return null;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const mapDbTaskToTask = (row: any): Task => ({
  id: row.id,
  title: row.title,
  description: row.description ?? "",
  priority: row.priority,
  columnId: row.column_id,
  dueDate: row.due_date ?? null,
  projectLink: row.project_link ?? "",
  checklist: row.checklist ?? [],
  attachments: row.attachments ?? [],
  tags: row.tags ?? [],
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  order: row.order ?? 0,
});

const isTemporaryTaskId = (id?: Task["id"] | null) => {
  return Boolean(id && String(id).startsWith("t-"));
};

const isTemporaryTagId = (id: string) => {
  const normalizedId = String(id).trim();

  return (
    normalizedId.startsWith("tag-") ||
    normalizedId.startsWith("temp-") ||
    normalizedId.startsWith("t-")
  );
};

const getDoneColumnId = (): ColumnId => {
  const doneColumn = COLUMNS.find((column) => {
    const normalizedId = String(column.id).toLowerCase();

    return (
      normalizedId === "done" ||
      normalizedId === "completed" ||
      normalizedId === "complete"
    );
  });

  return (doneColumn?.id ?? "done") as ColumnId;
};

const getErrorMessage = (error: unknown) => {
  return error instanceof Error ? error.message : "خطای ناشناخته رخ داده است";
};

export const TaskModal: React.FC<Props> = ({
  task,
  defaultColumn = "todo",
  onClose,
}) => {
  const {
    tags: allTags,
    addTask,
    updateTask,
    deleteTask,
    addTag,
    deleteTag,
  } = useStore();

  const [form, setForm] = useState({
    title: task?.title ?? "",
    description: task?.description ?? "",
    priority: (task?.priority ?? "medium") as Priority,
    columnId: (task?.columnId ?? defaultColumn) as ColumnId,
    dueDate: task?.dueDate ? new Date(task.dueDate) : null,
    tags: task?.tags ?? ([] as string[]),
    checklist: ((task?.checklist ?? []) as ExtendedChecklistItem[]).map(
      (item) => ({
        ...item,
        startDate: item.startDate ?? null,
        endDate: item.endDate ?? null,
      }),
    ),
    projectLink: task?.projectLink ?? "",
    attachments: (task?.attachments ?? []) as AttachmentItem[],
  });

  const [newCheckItem, setNewCheckItem] = useState("");
  const [newTagLabel, setNewTagLabel] = useState("");
  const [newTagColor, setNewTagColor] = useState(TAG_COLORS[0]);
  const [showTagCreate, setShowTagCreate] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [tagToDelete, setTagToDelete] = useState<string | null>(null);
  const [isDeletingTag, setIsDeletingTag] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const titleRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const submittingRef = useRef(false);

  const doneColumnId = getDoneColumnId();

  const selectedTagToDelete = tagToDelete
    ? allTags.find((tag) => String(tag.id) === tagToDelete)
    : null;

  useEffect(() => {
    titleRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !submittingRef.current) {
        onClose();
      }
    };

    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  useEffect(() => {
    setForm({
      title: task?.title ?? "",
      description: task?.description ?? "",
      priority: (task?.priority ?? "medium") as Priority,
      columnId: (task?.columnId ?? defaultColumn) as ColumnId,
      dueDate: task?.dueDate ? new Date(task.dueDate) : null,
      tags: task?.tags ?? ([] as string[]),
      checklist: ((task?.checklist ?? []) as ExtendedChecklistItem[]).map(
        (item) => ({
          ...item,
          startDate: item.startDate ?? null,
          endDate: item.endDate ?? null,
        }),
      ),
      projectLink: task?.projectLink ?? "",
      attachments: (task?.attachments ?? []) as AttachmentItem[],
    });

    setNewCheckItem("");
    setShowDeleteConfirm(false);
    setShowTagCreate(false);
    setTagToDelete(null);
    setIsDeletingTag(false);
    setErrors({});
  }, [task, defaultColumn]);

  const validate = () => {
    const validationErrors: Record<string, string> = {};

    if (!form.title.trim()) {
      validationErrors.title = "وارد کردن عنوان وظیفه الزامی است";
    }

    setErrors(validationErrors);

    return Object.keys(validationErrors).length === 0;
  };

  const updateChecklistItem = (
    id: string,
    updates: Partial<ExtendedChecklistItem>,
  ) => {
    setForm((currentForm) => ({
      ...currentForm,
      checklist: currentForm.checklist.map((item) =>
        item.id === id ? { ...item, ...updates } : item,
      ),
    }));
  };

  const handleSubmit = async () => {
    if (submittingRef.current) return;
    if (!validate()) return;

    submittingRef.current = true;
    setIsSubmitting(true);

    const completedItemsCount = form.checklist.filter(
      (item) => item.done,
    ).length;

    const checklistItemsCount = form.checklist.length;

    const isChecklistCompleted =
      checklistItemsCount > 0 &&
      completedItemsCount === checklistItemsCount;

    const nextColumnId: ColumnId = isChecklistCompleted
      ? doneColumnId
      : form.columnId;

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      priority: form.priority,
      column_id: nextColumnId,
      due_date: form.dueDate ? form.dueDate.toISOString() : null,
      project_link: form.projectLink.trim(),
      checklist: form.checklist,
      attachments: form.attachments,
      tags: [...new Set(form.tags)],
      updated_at: new Date().toISOString(),
    };

    try {
      const hasPersistentTaskId =
        Boolean(task?.id) && !isTemporaryTaskId(task?.id);

      if (hasPersistentTaskId && task?.id) {
        const { data, error } = await supabase
          .from("tasks")
          .update(payload)
          .eq("id", task.id)
          .select()
          .single();

        if (error) throw error;
        if (!data) throw new Error("اطلاعات وظیفه از سرور دریافت نشد.");

        const updatedTask = mapDbTaskToTask(data);
        updateTask(task.id, updatedTask);
        toast.success("وظیفه با موفقیت ذخیره شد");
      } else {
        const { data, error } = await supabase
          .from("tasks")
          .insert([payload])
          .select()
          .single();

        if (error) throw error;
        if (!data) throw new Error("وظیفه ایجاد شد اما اطلاعات آن دریافت نشد.");

        const createdTask = mapDbTaskToTask(data);

        if (task?.id && isTemporaryTaskId(task.id)) {
          updateTask(task.id, createdTask);
        } else {
          addTask(createdTask);
        }

        toast.success("وظیفه با موفقیت ایجاد شد");
      }

      onClose();
    } catch (error: unknown) {
      toast.error(`خطا در ذخیره‌سازی: ${getErrorMessage(error)}`);
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleDeleteTask = async () => {
    if (!task?.id || submittingRef.current) return;

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      if (isTemporaryTaskId(task.id)) {
        deleteTask(task.id);
        toast.success("وظیفه حذف شد");
        onClose();
        return;
      }

      const { error } = await supabase
        .from("tasks")
        .delete()
        .eq("id", task.id);

      if (error) throw error;

      deleteTask(task.id);
      toast.success("وظیفه با موفقیت حذف شد");
      onClose();
    } catch (error: unknown) {
      toast.error(`خطا در حذف: ${getErrorMessage(error)}`);
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error("حجم فایل نباید بیشتر از ۲ مگابایت باشد");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const newFile: AttachmentItem = {
        id: generateId(),
        name: file.name,
        size: `${(file.size / 1024).toFixed(1)} KB`,
        type: file.type,
        data: reader.result as string,
      };

      setForm((currentForm) => ({
        ...currentForm,
        attachments: [...currentForm.attachments, newFile],
      }));

      toast.success("فایل اضافه شد");
    };

    reader.onerror = () => {
      toast.error("خواندن فایل با خطا مواجه شد");
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const removeAttachment = (id: string) => {
    setForm((currentForm) => ({
      ...currentForm,
      attachments: currentForm.attachments.filter(
        (attachment) => attachment.id !== id,
      ),
    }));
  };

  const downloadFile = (file: AttachmentItem) => {
    const link = document.createElement("a");

    link.href = file.data;
    link.download = file.name;
    link.click();
  };

  const toggleTag = (id: string) => {
    setForm((currentForm) => ({
      ...currentForm,
      tags: currentForm.tags.includes(id)
        ? currentForm.tags.filter((tagId) => tagId !== id)
        : [...currentForm.tags, id],
    }));
  };

  const handleCreateTag = async () => {
    const label = newTagLabel.trim();

    if (!label) return;

    const duplicateTag = allTags.find(
      (tag) => tag.label.trim().toLowerCase() === label.toLowerCase(),
    );

    if (duplicateTag) {
      setForm((currentForm) => ({
        ...currentForm,
        tags: currentForm.tags.includes(duplicateTag.id)
          ? currentForm.tags
          : [...currentForm.tags, duplicateTag.id],
      }));

      setNewTagLabel("");
      setShowTagCreate(false);
      toast.info("این تگ از قبل وجود داشت و انتخاب شد");
      return;
    }

    const newTag = {
      label,
      color: newTagColor,
    };

    try {
      const { data, error } = await supabase
        .from("tags")
        .insert([newTag])
        .select()
        .single();

      if (error) throw error;
      if (!data) throw new Error("اطلاعات برچسب از سرور دریافت نشد.");

      addTag(data);

      setForm((currentForm) => ({
        ...currentForm,
        tags: currentForm.tags.includes(data.id)
          ? currentForm.tags
          : [...currentForm.tags, data.id],
      }));

      setNewTagLabel("");
      setShowTagCreate(false);
      toast.success("تگ جدید با موفقیت ساخته شد");
    } catch (error: unknown) {
      toast.error(`خطا در ایجاد تگ: ${getErrorMessage(error)}`);
    }
  };

  const openDeleteTagConfirm = (
    event: React.MouseEvent<HTMLButtonElement>,
    id: string,
  ) => {
    event.stopPropagation();

    if (isDeletingTag) return;

    setTagToDelete(String(id));
  };

  const closeDeleteTagConfirm = () => {
    if (isDeletingTag) return;

    setTagToDelete(null);
  };

  const handleDeleteTag = async () => {
    if (!tagToDelete || isDeletingTag) return;

    const normalizedId = String(tagToDelete).trim();

    if (!normalizedId) {
      setTagToDelete(null);
      return;
    }

    setIsDeletingTag(true);

    try {
      if (!isTemporaryTagId(normalizedId)) {
        const targetId: string | number = /^\d+$/.test(normalizedId)
          ? Number(normalizedId)
          : normalizedId;

        const { error } = await supabase
          .from("tags")
          .delete()
          .eq("id", targetId);

        if (error) {
          console.error("Supabase Delete Tag Error:", error);
          throw error;
        }
      }

      deleteTag(normalizedId);

      setForm((currentForm) => ({
        ...currentForm,
        tags: currentForm.tags.filter(
          (tagId) => String(tagId) !== normalizedId,
        ),
      }));

      toast.success("تگ با موفقیت حذف شد");
      setTagToDelete(null);
    } catch (error: unknown) {
      toast.error(`خطا در حذف تگ: ${getErrorMessage(error)}`);
    } finally {
      setIsDeletingTag(false);
    }
  };

  const addCheckItem = () => {
    const text = newCheckItem.trim();

    if (!text) return;

    setForm((currentForm) => ({
      ...currentForm,
      checklist: [
        ...currentForm.checklist,
        {
          id: generateId(),
          text,
          done: false,
          startDate: null,
          endDate: null,
        },
      ],
    }));

    setNewCheckItem("");
  };

  const toggleCheck = (id: string) => {
    setForm((currentForm) => {
      const nextChecklist = currentForm.checklist.map((item) =>
        item.id === id
          ? {
              ...item,
              done: !item.done,
            }
          : item,
      );

      const nextCompletedCount = nextChecklist.filter(
        (item) => item.done,
      ).length;

      const isCompleted =
        nextChecklist.length > 0 &&
        nextCompletedCount === nextChecklist.length;

      return {
        ...currentForm,
        checklist: nextChecklist,
        columnId: isCompleted ? doneColumnId : currentForm.columnId,
      };
    });
  };

  const removeCheckItem = (id: string) => {
    setForm((currentForm) => {
      const nextChecklist = currentForm.checklist.filter(
        (item) => item.id !== id,
      );

      const nextCompletedCount = nextChecklist.filter(
        (item) => item.done,
      ).length;

      const isCompleted =
        nextChecklist.length > 0 &&
        nextCompletedCount === nextChecklist.length;

      return {
        ...currentForm,
        checklist: nextChecklist,
        columnId: isCompleted ? doneColumnId : currentForm.columnId,
      };
    });
  };

  const completedCount = form.checklist.filter((item) => item.done).length;
  const totalCount = form.checklist.length;

  const progress =
    totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  const handleBackdropClick = (
    event: React.MouseEvent<HTMLDivElement>,
  ) => {
    if (
      event.target === event.currentTarget &&
      !submittingRef.current &&
      !isDeletingTag
    ) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[6px] animate-in fade-in duration-200"
      onClick={handleBackdropClick}
    >
      <div
        className="bg-white/95 backdrop-blur-xl rounded-3xl border border-slate-200/50 shadow-2xl w-full max-w-xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]"
        dir="rtl"
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse" />

            <h2 className="text-sm font-extrabold text-slate-800">
              {task ? "ویرایش وظیفه" : "وظیفه جدید"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting || isDeletingTag}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="بستن"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-6 overflow-y-auto flex-1 custom-scrollbar text-right">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-500">
              عنوان وظیفه
            </label>

            <input
              ref={titleRef}
              type="text"
              className={`w-full bg-slate-50 border-0 focus:ring-2 focus:ring-indigo-500/20 rounded-2xl px-4 h-11 text-sm font-medium transition-all ${
                errors.title
                  ? "ring-2 ring-rose-500/20 bg-rose-50/20"
                  : ""
              }`}
              placeholder="مثلاً: تهیه پروپوزال فنی..."
              value={form.title}
              onChange={(event) =>
                setForm((currentForm) => ({
                  ...currentForm,
                  title: event.target.value,
                }))
              }
            />

            {errors.title && (
              <span className="text-[10px] text-rose-500 font-bold">
                {errors.title}
              </span>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <LinkIcon size={13} className="text-slate-400" />
              لینک پروژه / مرجع
            </label>

            <input
              type="url"
              dir="ltr"
              className="w-full bg-slate-50 border-0 focus:ring-2 focus:ring-indigo-500/20 rounded-2xl px-4 h-11 text-sm font-medium text-indigo-600 placeholder:text-right"
              placeholder="https://example.com"
              value={form.projectLink}
              onChange={(event) =>
                setForm((currentForm) => ({
                  ...currentForm,
                  projectLink: event.target.value,
                }))
              }
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <Paperclip size={13} className="text-slate-400" />
              ضمیمه فایل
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
              <Plus size={16} />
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
                    type="button"
                    onClick={() => downloadFile(file)}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 transition-colors"
                    aria-label={`دانلود ${file.name}`}
                  >
                    <Download size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={() => removeAttachment(file.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                    aria-label={`حذف ${file.name}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <Tag size={13} className="text-slate-400" />
              برچسب‌ها
            </label>

            <div className="flex flex-wrap gap-1.5">
              {allTags.map((tag) => {
                const tagId = String(tag.id);
                const isSelected = form.tags.some(
                  (selectedId) => String(selectedId) === tagId,
                );

                return (
                  <div
                    key={tagId}
                    className="group relative flex items-center"
                  >
                    <button
                      type="button"
                      onClick={() => toggleTag(tag.id)}
                      disabled={isDeletingTag}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      style={
                        isSelected
                          ? {
                              backgroundColor: `${tag.color}15`,
                              color: tag.color,
                              borderColor: `${tag.color}40`,
                            }
                          : {
                              background: "white",
                              color: "#64748b",
                              borderColor: "#e2e8f0",
                            }
                      }
                    >
                      {isSelected && <Check size={11} />}
                      {tag.label}
                    </button>

                    <button
                      type="button"
                      onClick={(event) =>
                        openDeleteTagConfirm(event, tagId)
                      }
                      disabled={isDeletingTag}
                      className="w-7 h-7 flex items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 transition-all mr-1 disabled:opacity-50 disabled:cursor-not-allowed"
                      aria-label={`حذف برچسب ${tag.label}`}
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={() =>
                  setShowTagCreate((currentValue) => !currentValue)
                }
                disabled={isDeletingTag}
                className="px-3 py-1.5 rounded-lg border border-dashed border-indigo-300 text-indigo-600 text-xs font-bold hover:bg-indigo-50 transition-colors flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus size={12} />
                جدید
              </button>
            </div>

            {tagToDelete && (
              <div
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-rose-50 border border-rose-100 rounded-xl p-3 animate-in slide-in-from-top-2"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="flex items-start gap-2 text-rose-700">
                  <AlertTriangle
                    size={16}
                    className="shrink-0 mt-0.5"
                  />

                  <div className="space-y-0.5">
                    <p className="text-xs font-bold">
                      آیا از حذف این برچسب مطمئن هستید؟
                    </p>

                    {selectedTagToDelete && (
                      <p className="text-[11px] font-medium text-rose-600">
                        برچسب «{selectedTagToDelete.label}» حذف خواهد شد.
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <button
                    type="button"
                    onClick={closeDeleteTagConfirm}
                    disabled={isDeletingTag}
                    className="px-3 py-1.5 bg-white border border-slate-200 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    انصراف
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleDeleteTag()}
                    disabled={isDeletingTag}
                    className="min-w-[92px] px-3 py-1.5 bg-rose-600 text-white rounded-lg text-xs font-bold hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isDeletingTag ? "در حال حذف..." : "بله، حذف شود"}
                  </button>
                </div>
              </div>
            )}

            {showTagCreate && (
              <div className="flex flex-col gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200 animate-in slide-in-from-top-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    className="flex-1 bg-white border border-slate-200 rounded-lg px-3 h-8 text-xs font-medium focus:ring-1 focus:ring-indigo-500"
                    placeholder="نام تگ جدید..."
                    value={newTagLabel}
                    onChange={(event) =>
                      setNewTagLabel(event.target.value)
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        void handleCreateTag();
                      }
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => void handleCreateTag()}
                    className="bg-indigo-600 text-white px-4 h-8 rounded-lg text-xs font-bold hover:bg-indigo-700 transition-colors"
                  >
                    ثبت
                  </button>
                </div>

                <div className="flex gap-1.5 items-center">
                  <span className="text-[10px] font-bold text-slate-400">
                    رنگ:
                  </span>

                  {TAG_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setNewTagColor(color)}
                      className={`w-5 h-5 rounded-full border transition-all ${
                        newTagColor === color
                          ? "ring-2 ring-indigo-500 scale-110"
                          : ""
                      }`}
                      style={{ background: color }}
                      aria-label={`انتخاب رنگ ${color}`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-500">
              توضیحات تکمیلی
            </label>

            <textarea
              className="w-full bg-slate-50 border-0 focus:ring-2 focus:ring-indigo-500/20 rounded-2xl p-3.5 text-sm font-medium transition-all resize-none"
              rows={3}
              placeholder="جزئیات وظیفه..."
              value={form.description}
              onChange={(event) =>
                setForm((currentForm) => ({
                  ...currentForm,
                  description: event.target.value,
                }))
              }
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-500 flex items-center gap-1.5">
                <Layers size={13} className="text-slate-400" />
                اولویت
              </label>

              <div className="flex gap-1.5 flex-wrap">
                {(
                  ["low", "medium", "high", "urgent"] as Priority[]
                ).map((priority) => (
                  <button
                    key={priority}
                    type="button"
                    onClick={() =>
                      setForm((currentForm) => ({
                        ...currentForm,
                        priority,
                      }))
                    }
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-all ${
                      form.priority === priority
                        ? `${PRIORITY_CONFIG[priority].bg} ${PRIORITY_CONFIG[priority].color} border-indigo-200 ring-2 ring-indigo-500/10`
                        : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${PRIORITY_CONFIG[priority].dot}`}
                    />
                    {PRIORITY_CONFIG[priority].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-500">
                انتقال به ستون
              </label>

              <select
                className="w-full bg-slate-50 border-0 focus:ring-2 focus:ring-indigo-500/20 rounded-2xl px-4 h-11 text-sm font-bold text-slate-700"
                value={form.columnId}
                onChange={(event) =>
                  setForm((currentForm) => ({
                    ...currentForm,
                    columnId: event.target.value as ColumnId,
                  }))
                }
              >
                {COLUMNS.map((column) => (
                  <option key={column.id} value={column.id}>
                    {column.icon} &nbsp; {column.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5 flex flex-col">
            <label className="block text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <Calendar size={13} className="text-slate-400" />
              موعد تحویل
            </label>

            <DatePicker
              value={form.dueDate}
              onChange={(date: any) =>
                setForm((currentForm) => ({
                  ...currentForm,
                  dueDate: date ? date.toDate() : null,
                }))
              }
              calendar={persian}
              locale={persian_fa}
              calendarPosition="bottom-right"
              inputClass="w-full bg-slate-50 border-0 focus:ring-2 focus:ring-indigo-500/20 rounded-2xl px-4 h-11 text-sm font-medium text-right"
              placeholder="انتخاب تاریخ..."
              containerClassName="w-full"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <ListTodo size={13} className="text-slate-400" />
              چک‌لیست
            </label>

            {form.checklist.length > 0 && (
              <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-3.5 space-y-3 text-right">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400">
                    میزان پیشرفت:
                  </span>

                  <span className="text-[10px] font-extrabold text-indigo-600">
                    {toPersianDigits(Math.round(progress))}% (
                    {toPersianDigits(completedCount)} از{" "}
                    {toPersianDigits(totalCount)})
                  </span>
                </div>

                <div className="h-1.5 bg-slate-200/70 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 transition-all duration-500 rounded-full"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="space-y-2 max-h-[260px] overflow-y-auto custom-scrollbar pr-1">
                  {form.checklist.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col gap-3 bg-white rounded-xl p-3 border border-slate-100 group"
                    >
                      <div className="flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 flex-1 min-w-0">
                          <button
                            type="button"
                            onClick={() => toggleCheck(item.id)}
                            className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                              item.done
                                ? "bg-indigo-600 border-indigo-600 text-white"
                                : "border-slate-300 bg-white hover:border-indigo-400"
                            }`}
                            aria-label={
                              item.done
                                ? `لغو انجام ${item.text}`
                                : `انجام ${item.text}`
                            }
                          >
                            {item.done && (
                              <Check size={12} strokeWidth={3} />
                            )}
                          </button>

                          <span
                            className={`text-xs font-semibold truncate flex-1 ${
                              item.done
                                ? "line-through text-slate-400"
                                : "text-slate-700"
                            }`}
                          >
                            {item.text}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeCheckItem(item.id)}
                          className="p-1 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all rounded-md"
                          aria-label={`حذف ${item.text}`}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pr-7">
                        <div className="flex flex-col gap-1">
                          <label className="block text-[10px] text-slate-400 font-bold">
                            تاریخ شروع
                          </label>

                          <DatePicker
                            value={toJsDate(item.startDate)}
                            onChange={(date: any) =>
                              updateChecklistItem(item.id, {
                                startDate: date
                                  ? date.toDate().toISOString()
                                  : null,
                              })
                            }
                            calendar={persian}
                            locale={persian_fa}
                            calendarPosition="bottom-right"
                            inputClass="w-full h-9 px-3 rounded-lg bg-slate-50 border border-slate-200 text-[11px] font-medium text-right"
                            placeholder="تاریخ شروع"
                            containerClassName="w-full"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="block text-[10px] text-slate-400 font-bold">
                            تاریخ پایان
                          </label>

                          <DatePicker
                            value={toJsDate(item.endDate)}
                            onChange={(date: any) =>
                              updateChecklistItem(item.id, {
                                endDate: date
                                  ? date.toDate().toISOString()
                                  : null,
                              })
                            }
                            calendar={persian}
                            locale={persian_fa}
                            calendarPosition="bottom-right"
                            inputClass="w-full h-9 px-3 rounded-lg bg-slate-50 border border-slate-200 text-[11px] font-medium text-right"
                            placeholder="تاریخ پایان"
                            containerClassName="w-full"
                          />
                        </div>
                      </div>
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
                onChange={(event) =>
                  setNewCheckItem(event.target.value)
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addCheckItem();
                  }
                }}
              />

              <button
                type="button"
                onClick={addCheckItem}
                className="bg-indigo-600 text-white rounded-xl px-3.5 h-9 hover:bg-indigo-700 active:scale-95 transition-all flex items-center justify-center"
                aria-label="افزودن آیتم چک‌لیست"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex flex-col gap-3">
          {showDeleteConfirm ? (
            <div className="flex items-center justify-between bg-rose-50 border border-rose-100 rounded-2xl p-3 animate-in slide-in-from-bottom-2">
              <div className="flex items-center gap-2 text-rose-700">
                <AlertTriangle size={16} />
                <span className="text-xs font-bold">
                  آیا از حذف مطمئن هستید؟
                </span>
              </div>

              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={isSubmitting}
                  className="px-3 py-1.5 bg-white border border-slate-200 text-slate-600 rounded-lg text-xs font-bold disabled:opacity-50"
                >
                  انصراف
                </button>

                <button
                  type="button"
                  onClick={() => void handleDeleteTask()}
                  disabled={isSubmitting}
                  className="px-3 py-1.5 bg-rose-600 text-white rounded-lg text-xs font-bold hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? "در حال حذف..." : "بله، حذف شود"}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-row items-center justify-between w-full">
              <div>
                {task && (
                  <button
                    type="button"
                    onClick={() => setShowDeleteConfirm(true)}
                    disabled={isSubmitting || isDeletingTag}
                    className="flex items-center gap-1.5 px-4 h-10 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-all disabled:opacity-50"
                  >
                    <Trash2 size={14} />
                    حذف وظیفه
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting || isDeletingTag}
                  className="px-4 h-10 rounded-xl text-xs font-bold text-slate-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  انصراف
                </button>

                <button
                  type="button"
                  onClick={() => void handleSubmit()}
                  disabled={isSubmitting || isDeletingTag}
                  className="flex items-center gap-2 text-xs font-bold text-white px-5 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 shadow-md active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    "در حال ذخیره..."
                  ) : (
                    <>
                      <Save size={14} />
                      {task ? "ذخیره تغییرات" : "ایجاد کار جدید"}
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
