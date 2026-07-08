import React from 'react';
import { CheckCircle2, Clock, AlertTriangle, TrendingUp } from 'lucide-react';
import { useStore } from '../../store';

export const StatsBar: React.FC = () => {
  const { tasks } = useStore();
  const today = new Date(); today.setHours(0, 0, 0, 0);

  const total = tasks.length;
  const done = tasks.filter(t => t.columnId === 'done').length;
  const inProg = tasks.filter(t => t.columnId === 'in-progress').length;
  const overdue = tasks.filter(t => {
    if (!t.dueDate || t.columnId === 'done') return false;
    const d = new Date(t.dueDate); d.setHours(0, 0, 0, 0);
    return d < today;
  }).length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  const stats = [
    { icon: CheckCircle2, label: 'انجام شده', value: done, color: 'text-emerald-600', bg: 'bg-emerald-50', ring: 'ring-emerald-200' },
    { icon: Clock, label: 'در حال انجام', value: inProg, color: 'text-amber-600', bg: 'bg-amber-50', ring: 'ring-amber-200' },
    { icon: AlertTriangle, label: 'تأخیر', value: overdue, color: 'text-red-600', bg: 'bg-red-50', ring: 'ring-red-200' },
    { icon: TrendingUp, label: 'پیشرفت کلی', value: `${pct}%`, color: 'text-brand-600', bg: 'bg-brand-50', ring: 'ring-brand-200' },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {stats.map((s, i) => (
        <div
          key={i}
          className="glass rounded-xl border border-white/60 shadow-card px-4 py-3 flex items-center justify-between animate-fade-in"
          style={{ animationDelay: `${i * 60}ms` }}
        >
          <div className={`p-2 rounded-lg ${s.bg} ring-1 ${s.ring}`}>
            <s.icon size={16} className={s.color} />
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-400 font-medium">{s.label}</p>
            <p className={`text-[13px] font-bold ${s.color}`}>{s.value}</p>
          </div>


        </div>
      ))}
    </div>
  );
};
