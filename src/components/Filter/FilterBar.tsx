import React, { useState } from 'react';
import { Search, Filter, X, ChevronDown } from 'lucide-react';
import { useStore, PRIORITY_CONFIG } from '../../store';
import { Priority } from '../../types';

export const FilterBar: React.FC = () => {
  const { filter, tags, setFilter, clearFilter } = useStore();
  const [open, setOpen] = useState(false);

  const hasActiveFilters =
    filter.priorities.length > 0 ||
    filter.tags.length > 0 ||
    filter.dueDateRange !== 'all' ||
    filter.search !== '';

  const togglePriority = (p: Priority) => {
    const current = filter.priorities;
    const next = current.includes(p) ? current.filter(x => x !== p) : [...current, p];
    setFilter({ priorities: next });
  };

  const toggleTag = (id: string) => {
    const current = filter.tags;
    const next = current.includes(id) ? current.filter(x => x !== id) : [...current, id];
    setFilter({ tags: next });
  };

  return (
    <div className="glass rounded-2xl border border-white/60 shadow-card p-3">
      <div className="flex items-center gap-2">
        {/* Search */}
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="...جستجوی وظایف "
            value={filter.search}
            onChange={e => setFilter({ search: e.target.value })}
            className="input pl-9 h-9 text-right"
          />
          {filter.search && (
            <button
              onClick={() => setFilter({ search: '' })}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Filter toggle */}
        <button
          onClick={() => setOpen(!open)}
          className={`flex items-center gap-1.5 px-3 h-9 rounded-lg border text-sm font-medium transition-all
            ${open || hasActiveFilters
              ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
              : 'bg-white text-slate-600 border-surface-200 hover:border-brand-300 hover:text-brand-600'}`}
        >
          <Filter size={14} />
          فیلتر
          {hasActiveFilters && (
            <span className="bg-white/30 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">
              {filter.priorities.length + filter.tags.length + (filter.dueDateRange !== 'all' ? 1 : 0)}
            </span>
          )}
          <ChevronDown size={13} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>

        {/* Clear */}
        {hasActiveFilters && (
          <button
            onClick={clearFilter}
            className="flex items-center gap-1 px-3 h-9 rounded-lg border border-red-200 text-red-500 bg-red-50 text-sm font-medium hover:bg-red-100 transition-all"
          >
            <X size={13} />
            پاک
          </button>
        )}
      </div>

      {/* Expanded filter panel */}
      {open && (
        <div className="mt-3 pt-3 border-t border-surface-200 animate-slide-in">
          <div className="flex flex-wrap gap-[15rem]" dir='rtl'>
            {/* Priority filter */}
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">اولویت</p>
              <div className="flex flex-wrap gap-1.5">
                {(['urgent', 'high', 'medium', 'low'] as Priority[]).map(p => {
                  const conf = PRIORITY_CONFIG[p];
                  const active = filter.priorities.includes(p);
                  return (
                    <button
                      key={p}
                      onClick={() => togglePriority(p)}
                      className={`tag-chip border cursor-pointer transition-all ${
                        active ? `${conf.bg} ${conf.color} ${conf.border} ring-1 ring-offset-1` : 'bg-white text-slate-500 border-surface-200 hover:border-slate-300'
                      }`}
                    >
                      <span className={`priority-dot ${conf.dot}`} />
                      {conf.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tag filter */}
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">تگ‌ها</p>
              <div className="flex flex-wrap gap-1.5">
                {tags.map(tag => {
                  const active = filter.tags.includes(tag.id);
                  return (
                    <button
                      key={tag.id}
                      onClick={() => toggleTag(tag.id)}
                      className="tag-chip border cursor-pointer transition-all"
                      style={active ? {
                        backgroundColor: tag.color + '20',
                        color: tag.color,
                        borderColor: tag.color + '60',
                        boxShadow: `0 0 0 1px ${tag.color}40`,
                      } : { background: 'white', color: '#64748b', borderColor: '#e2e8f0' }}
                    >
                      {tag.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Due date filter */}
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">موعد تحویل</p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { value: 'all',     label: 'همه' },
                  { value: 'today',   label: 'امروز' },
                  { value: 'week',    label: 'این هفته' },
                  { value: 'overdue', label: 'گذشته' },
                ].map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setFilter({ dueDateRange: opt.value as any })}
                    className={`px-3 py-1 rounded-lg text-xs font-medium border transition-all ${
                      filter.dueDateRange === opt.value
                        ? 'bg-brand-600 text-white border-brand-600'
                        : 'bg-white text-slate-500 border-surface-200 hover:border-brand-300'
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
