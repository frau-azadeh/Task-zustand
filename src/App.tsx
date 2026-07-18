import { useEffect, useState } from "react";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { ToastContainer, toast } from "react-toastify"; // از toast استفاده می‌کنیم تا خطا رفع شود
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

// اکسپورت می‌کنیم تا در بقیه جاها هم استفاده شود
export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseKey);

function LoginScreen({ onLogin }: { onLogin: (userId: string, mobile: string) => void }) {
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // فراخوانی تابع RPC که در دیتابیس ساختیم
      const { data, error: loginError } = await supabase.rpc("login_app_user", {
        p_mobile: mobile,
        p_password: password,
      });

      if (loginError) throw loginError;

      if (data && data.success) {
        localStorage.setItem("isAuthenticated", "true");
        localStorage.setItem("userId", data.user_id);
        localStorage.setItem("userMobile", mobile);
        onLogin(data.user_id, mobile);
      } else {
        setError("شماره موبایل یا رمز عبور اشتباه است.");
      }
    } catch (err: any) {
      setError(err.message || "خطا در برقراری ارتباط");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-surface-100 via-surface-50 to-indigo-50/30 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-lg p-6 relative z-10">
        <h1 className="text-2xl font-bold text-center mb-6">ورود به حامی‌تسک</h1>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm mb-1 text-right">شماره موبایل</label>
            <input
              type="text"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="0912xxxxxxx"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 text-left"
              dir="ltr"
            />
          </div>

          <div>
            <label className="block text-sm mb-1 text-right">رمز عبور</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="****"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 text-left"
              dir="ltr"
            />
          </div>

          {error && (
            <div className="text-red-500 text-sm text-center font-medium bg-red-50 py-2 rounded-lg">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-indigo-600 text-white py-2 font-medium hover:bg-indigo-700 transition disabled:opacity-50"
          >
            {loading ? "در حال بررسی..." : "ورود"}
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

  const handleLogout = () => {
    localStorage.clear();
    setIsAuthenticated(false);
    toast.info("از سیستم خارج شدید");
  };

  useEffect(() => {
    if (!isAuthenticated) return;

    const setupNotifications = async () => {
      try {
        const granted = await requestNotificationPermission();
        if (granted) {
          await registerPushSubscription();
        }
      } catch (err) {
        console.error("Notification setup error:", err);
      }
    };

    void setupNotifications();
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return <LoginScreen onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-surface-100 via-surface-50 to-indigo-50/30" dir="rtl">
      <ToastContainer position="top-center" rtl theme="colored" />

      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-indigo-200/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-purple-200/20 blur-3xl" />
      </div>

      <div className="relative">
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
