import React, { useState, useEffect, useRef } from 'react';
import { X, Plus, Check, Calendar, Tag, AlertCircle, Save } from 'lucide-react';
import { Task, Priority, ColumnId, ChecklistItem,  } from '../../types';

import { useStore, PRIORITY_CONFIG, COLUMNS } from '../../store';
import { generateId, TAG_COLORS } from '../../utils';

interface Props {
  task?: Task | null;
  defaultColumn?: ColumnId;
  onClose: () => void;
}

export const TaskModal: React.FC<Props> = ({ task, defaultColumn = 'todo', onClose }) => {
  const { tags: allTags, addTask, updateTask, addTag } = useStore();
  const [form, setForm] = useState({
    title: task?.title ?? '',
    description: task?.description ?? '',
    priority: (task?.priority ?? 'medium') as Priority,
    columnId: (task?.columnId ?? defaultColumn) as ColumnId,
    dueDate: task?.dueDate ? task.dueDate.slice(0, 10) : '',
    tags: task?.tags ?? [] as string[],
    checklist: task?.checklist ?? [] as ChecklistItem[],
  });
  const [newCheckItem, setNewCheckItem] = useState('');
  const [newTagLabel, setNewTagLabel] = useState('');
  const [newTagColor, setNewTagColor] = useState(TAG_COLORS[0]);
  const [showTagCreate, setShowTagCreate] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = 'عنوان الزامی است';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const payload = {
      ...form,
      dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null,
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
    setForm(f => ({
      ...f,
      checklist: [...f.checklist, { id: generateId(), text: newCheckItem.trim(), done: false }],
    }));
    setNewCheckItem('');
  };

  const toggleCheck = (id: string) => {
    setForm(f => ({
      ...f,
      checklist: f.checklist.map(c => c.id === id ? { ...c, done: !c.done } : c),
    }));
  };

  const removeCheck = (id: string) => {
    setForm(f => ({ ...f, checklist: f.checklist.filter(c => c.id !== id) }));
  };

  const toggleTag = (id: string) => {
    setForm(f => ({
      ...f,
      tags: f.tags.includes(id) ? f.tags.filter(t => t !== id) : [...f.tags, id],
    }));
  };

  const handleCreateTag = () => {
    if (!newTagLabel.trim()) return;
    addTag({ label: newTagLabel.trim(), color: newTagColor });
    setNewTagLabel('');
    setShowTagCreate(false);
  };

  const progress = form.checklist.length > 0
    ? (form.checklist.filter(c => c.done).length / form.checklist.length) * 100
    : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      style={{ background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(4px)' }}
    >
      <div className="bg-white rounded-2xl shadow-card-lg w-full max-w-lg animate-scale-in overflow-hidden" dir='rtl'>
        {/* Modal header */}
        <div className="px-6 py-4 border-b border-surface-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-800">
            {task ? 'ویرایش وظیفه' : 'وظیفه جدید'}
          </h2>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-surface-100 rounded-lg transition-all">
            <X size={18} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="px-6 py-4 space-y-4 max-h-[70vh] overflow-y-auto">

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              عنوان <span className="text-red-500">*</span>
            </label>
            <input
              ref={titleRef}
              type="text"
              className={`input ${errors.title ? 'border-red-400 ring-1 ring-red-300' : ''}`}
              placeholder="عنوان وظیفه را بنویسید..."
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            />
            {errors.title && (
              <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                <AlertCircle size={11} /> {errors.title}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">توضیحات</label>
            <textarea
              className="input resize-none"
              rows={3}
              placeholder="توضیح بیشتر..."
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            />
          </div>

          {/* Priority + Column */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">اولویت</label>
              <div className="flex gap-1.5 flex-wrap">
                {(['low', 'medium', 'high', 'urgent'] as Priority[]).map(p => {
                  const c = PRIORITY_CONFIG[p];
                  const active = form.priority === p;
                  return (
                    <button
                      key={p}
                      onClick={() => setForm(f => ({ ...f, priority: p }))}
                      className={`tag-chip border transition-all text-xs ${active ? `${c.bg} ${c.color} ${c.border} ring-1 ring-offset-1` : 'bg-white text-slate-500 border-surface-200'
                        }`}
                    >
                      <span className={`priority-dot ${c.dot}`} />
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">ستون</label>
              <select
                className="input text-sm"
                value={form.columnId}
                onChange={e => setForm(f => ({ ...f, columnId: e.target.value as ColumnId }))}
              >
                {COLUMNS.map(col => (
                  <option key={col.id} value={col.id}>{col.icon} {col.title}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Due date */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1">
              <Calendar size={12} /> موعد تحویل
            </label>
            <input
              type="date"
              className="input"
              value={form.dueDate}
              onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))}
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1">
              <Tag size={12} /> تگ‌ها
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {allTags.map(tag => {
                const active = form.tags.includes(tag.id);
                return (
                  <button
                    key={tag.id}
                    onClick={() => toggleTag(tag.id)}
                    className="tag-chip border transition-all"
                    style={active ? {
                      backgroundColor: tag.color + '20',
                      color: tag.color,
                      borderColor: tag.color + '60',
                      boxShadow: `0 0 0 2px ${tag.color}30`,
                    } : { background: 'white', color: '#94a3b8', borderColor: '#e2e8f0' }}
                  >
                    {active && <Check size={9} />}
                    {tag.label}
                  </button>
                );
              })}
              <button
                onClick={() => setShowTagCreate(!showTagCreate)}
                className="tag-chip border border-dashed border-brand-300 text-brand-500 hover:bg-brand-50 transition-all"
              >
                <Plus size={10} /> تگ جدید
              </button>
            </div>

            {showTagCreate && (
              <div className="flex items-center gap-2 bg-surface-50 rounded-lg p-2.5 animate-slide-in">
                <input
                  type="text"
                  className="input flex-1 h-8 text-xs"
                  placeholder="نام تگ..."
                  value={newTagLabel}
                  onChange={e => setNewTagLabel(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleCreateTag(); }}
                />
                <div className="flex gap-1">
                  {TAG_COLORS.slice(0, 6).map(c => (
                    <button
                      key={c}
                      onClick={() => setNewTagColor(c)}
                      className="w-5 h-5 rounded-full transition-transform hover:scale-110 border-2"
                      style={{
                        background: c,
                        borderColor: newTagColor === c ? '#334155' : 'transparent',
                      }}
                    />
                  ))}
                </div>
                <button onClick={handleCreateTag} className="btn-primary text-xs px-3 py-1.5 h-8">
                  افزودن
                </button>
              </div>
            )}
          </div>

          {/* Checklist */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              چک‌لیست
              {form.checklist.length > 0 && (
                <span className="ml-2 text-slate-400 font-normal">
                  {form.checklist.filter(c => c.done).length}/{form.checklist.length} انجام شده
                </span>
              )}
            </label>

            {form.checklist.length > 0 && (
              <div className="mb-2">
                <div className="h-1.5 bg-surface-200 rounded-full overflow-hidden mb-2">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${progress}%`,
                      background: 'linear-gradient(90deg,#5b73f2,#8b5cf6)',
                    }}
                  />
                </div>
                <div className="space-y-1.5">
                  {form.checklist.map(item => (
                    <div key={item.id} className="flex items-center gap-2 group">
                      <button
                        onClick={() => toggleCheck(item.id)}
                        className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-all ${item.done
                            ? 'bg-brand-600 border-brand-600'
                            : 'border-slate-300 hover:border-brand-400'
                          }`}
                      >
                        {item.done && <Check size={10} className="text-white" />}
                      </button>
                      <span className={`text-sm flex-1 ${item.done ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                        {item.text}
                      </span>
                      <button
                        onClick={() => removeCheck(item.id)}
                        className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-all"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                className="input flex-1 h-8 text-xs"
                placeholder="آیتم جدید چک‌لیست..."
                value={newCheckItem}
                onChange={e => setNewCheckItem(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') addCheckItem(); }}
              />
              <button onClick={addCheckItem} className="btn-primary text-xs px-3 py-1 h-8">
                <Plus size={13} />
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-surface-100 flex items-center justify-between" dir='ltr'>
          <button onClick={onClose} className="btn-ghost text-sm">
            انصراف
          </button>
          <button
            onClick={handleSubmit}
            className="flex items-center gap-2 text-sm text-white px-4 py-2 rounded-lg
             bg-gradient-to-r from-brand-500 via-brand-600 to-brand-700
             hover:from-brand-600 hover:via-brand-700 hover:to-brand-800
             shadow-lg hover:shadow-xl transition-all duration-300 active:scale-95"
          >
            <Save size={15} />
            {task ? 'ذخیره تغییرات' : 'افزودن وظیفه'}
          </button>
        </div>
      </div>
    </div>
  );
};
