import React from "react";
import { Plus, Layers, LogOut } from "lucide-react";

interface Props {
  onNewTask: () => void;
  onLogout: () => void;
}

export const Header: React.FC<Props> = ({ onNewTask, onLogout }) => {
<<<<<<< HEAD
=======
  const userMobile = localStorage.getItem("userMobile");

>>>>>>> 6489802790d8411be6eb66cb733b9db0a27b5b04
  return (
    <header
      className="sticky top-0 z-40 w-full border-b border-zinc-200/70 bg-white/85 backdrop-blur-md transition-all duration-300"
      dir="rtl"
    >
      <div className="mx-auto max-w-8xl px-4 sm:px-6 lg:px-10">
        <div className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-zinc-700 to-zinc-900 shadow-sm shadow-zinc-900/10 transition-transform duration-300 hover:scale-[1.02]">
              <Layers size={20} className="text-yellow-400" />
              <div className="absolute inset-0 -z-10 rounded-xl bg-yellow-400/15 blur-md" />
            </div>

            <div className="flex flex-col leading-tight">
<<<<<<< HEAD
              <span className="mt-0.5 text-[12px] font-medium text-zinc-500">
=======
              <span className="text-sm font-semibold text-zinc-900">
>>>>>>> 6489802790d8411be6eb66cb733b9db0a27b5b04
                سامانه مدیریت هوشمند وظایف
              </span>
              {userMobile && (
                <span className="mt-0.5 text-[12px] font-medium text-zinc-500">
                  {userMobile}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onLogout}
<<<<<<< HEAD
              className="flex items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 shadow-sm transition-all duration-300 hover:bg-zinc-50"
=======
              className="group flex items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 shadow-sm transition-all duration-300 hover:bg-zinc-50 hover:border-zinc-300 active:scale-[0.98]"
>>>>>>> 6489802790d8411be6eb66cb733b9db0a27b5b04
            >
              <LogOut size={18} />
              <span className="hidden sm:inline">خروج</span>
            </button>

            <button
              onClick={onNewTask}
              className="group flex items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-zinc-900/10 transition-all duration-300 hover:bg-zinc-800 hover:shadow-md hover:shadow-zinc-900/15 active:scale-[0.98]"
            >
              <Plus
                size={18}
                className="transition-transform duration-300 ease-out group-hover:rotate-90"
              />
              <span className="hidden sm:inline">وظیفه جدید</span>
              <span className="sm:hidden">جدید</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
