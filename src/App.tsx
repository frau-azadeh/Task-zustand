import { useEffect, useState } from "react";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Header } from "./components/UI/Header";
import { Board } from "./components/Board/Board";
import { TaskModal } from "./components/Modal/TaskModal";
import {
  registerPushSubscription,
  requestNotificationPermission,
} from "./utils/notifications";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

const supabase: SupabaseClient = createClient(supabaseUrl, supabaseKey);

// --- بخش لاگین جدید با اتصال به دیتابیس ---
function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!mobile.trim() || !password.trim()) {
      setError("شماره موبایل و رمز عبور را وارد کنید.");
      return;
    }

    try {
      setLoading(true);
      // فراخوانی تابع RPC که در تصویر قبل خطا می‌داد (مطمئن شو pgcrypto را فعال کرده‌ای)
      const { data, error: rpcError } = await supabase.rpc("login_app_user", {
        p_mobile: mobile.trim(),
        p_password: password,
      });

      if (rpcError) throw rpcError;

      const user = Array.isArray(data) ? data[0] : null;

      if (!user) {
        setError("شماره موبایل یا رمز عبور اشتباه است.");
        return;
      }

      // ذخیره اطلاعات کاربر برای استفاده در کل اپلیکیشن
      localStorage.setItem("isAuthenticated", "true");
      localStorage.setItem("userId", user.id);
      localStorage.setItem("userMobile", user.mobile);
      
      onLogin();
    } catch (err) {
      console.error("Login error:", err);
      setError("خطا در برقراری ارتباط با سرور.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-surface-100 via-surface-50 to-indigo-50/30 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-lg p-6 relative z-10 border border-slate-100">
        <h1 className="text-2xl font-bold text-center mb-6 text-slate-800">ورود به حامی‌تسک</h1>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">شماره موبایل</label>
            <input
              type="text"
              dir="ltr"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="0912xxxxxxx"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">رمز عبور</label>
            <input
              type="password"
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 text-sm p-3 rounded-lg text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 text-white py-2.5 font-bold hover:bg-blue-700 transition shadow-md shadow-blue-200 disabled:opacity-50"
          >
            {loading ? "در حال بررسی..." : "ورود به سیستم"}
          </button>
        </form>
      </div>
    </div>
  );
}

function App() {
  const [showNewTask, setShowNewTask] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(
    localStorage.getItem("isAuthenticated") === "true",
  );

  // تابع خروج (می‌توانی به Header پاس بدهی)
  const handleLogout = () => {
    localStorage.clear();
    setIsAuthenticated(false);
    window.location.reload(); // برای پاکسازی کامل استیت‌ها
  };

  useEffect(() => {
    if (!isAuthenticated) return;

    const setupApp = async () => {
      try {
        // تست اتصال و دسترسی
        const { error } = await supabase.from("tasks").select("id").limit(1);
        if (error) throw error;

        // تنظیم نوتیفیکیشن
        const granted = await requestNotificationPermission();
        if (granted) {
          await registerPushSubscription();
        }
      } catch (err) {
        console.error("Init error:", err);
      }
    };

    void setupApp();
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return <LoginScreen onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-surface-100 via-surface-50 to-indigo-50/30">
      <ToastContainer
        position="top-center"
        autoClose={3000}
        rtl
        theme="colored"
      />

      {/* دکوراسیون پس‌زمینه */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-brand-200/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-purple-200/20 blur-3xl" />
      </div>

      <div className="relative">
        {/* هدر با قابلیت خروج */}
        <Header 
          onNewTask={() => setShowNewTask(true)} 
          onLogout={handleLogout} 
        />

        <main className="px-4 pb-6">
          <Board />
        </main>
      </div>

      {showNewTask && <TaskModal onClose={() => setShowNewTask(false)} />}
    </div>
  );
}

export default App;
