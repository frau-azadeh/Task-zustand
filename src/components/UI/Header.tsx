import React from 'react';
import { Plus, Layers } from 'lucide-react';

interface Props {
  onNewTask: () => void;
}

export const Header: React.FC<Props> = ({ onNewTask }) => {
  return (
    <header className="glass border-b border-white/60 shadow-sm sticky top-0 z-40" dir='rtl'>
      <div className="w-[95rem] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-gradient-to-br from-brand-500 to-purple-600 rounded-lg flex items-center justify-center shadow-sm">
            <Layers size={16} className="text-white" />
          </div>
          <div>
            <span className="font-bold text-slate-800 text-sm tracking-tight">TaskMaster</span>
            <span className="text-[10px] text-slate-400 block leading-none -mt-0.5">مدیریت وظایف</span>
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2">
          <button
            onClick={onNewTask}
            className="flex items-center gap-2 text-sm group px-4 py-2 rounded-xl text-white bg-gradient-to-r from-brand-500 to-brand-700 hover:from-brand-600 hover:to-brand-800 transition-all duration-300 shadow-glow"
          >
            <Plus
              size={16}
              className="transition-transform group-hover:rotate-90 duration-200"
            />
            <span className="hidden sm:inline">وظیفه جدید</span>
            <span className="sm:hidden">جدید</span>
          </button>
        </div>
      </div>
    </header>
  );
};
