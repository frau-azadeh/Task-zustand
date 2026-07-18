import { useEffect, useState, type FormEvent } from "react";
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

export const supabase: SupabaseClient = createClient(
  supabaseUrl,
  supabaseKey,
);

type LoginResponse = {
  success: boolean;
  user_id?: string;
  message?: string;
};

type LoginScreenProps = {
  onLogin: () => void;
};

function LoginScreen({ onLogin }: LoginScreenProps) {
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const normalizedMobile = mobile.trim();

    if (!normalizedMobile || !password.trim()) {
      setError("شماره موبایل و رمز عبور را وارد کنید.");
      return;
    }

    try {
      setLoading(true);

      const { data, error: rpcError } = await supabase.rpc(
        "login_app_user",
        {
          p_mobile: normalizedMobile,
          p_password: password,
        },
      );

      if (rpcError) {
        throw rpcError;
      }

      const loginResult = data as LoginResponse | null;

      if (!loginResult?.success || !loginResult.user_id) {
        setError("شماره موبایل یا رمز عبور اشتباه است.");
        return;
      }

      localStorage.setItem("isAuthenticated", "true");
      localStorage.setItem("userId", loginResult.user_id);
      localStorage.setItem("userMobile", normalizedMobile);

      onLogin();
    } catch (err) {
      console.error("Login error:", err);
      setError("خطا در برقراری ارتباط با سرور.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-gradient-to-br from-surface-100 via-surface-50 to-indigo-50/30 px-4"
      dir="rtl"
    >
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-lg">
        <h1 className="mb-6 text-center text-2xl font-bold text-slate-800">
          ورود به حامی‌تسک
        </h1>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label
              htmlFor="mobile"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              شماره موبایل
            </label>

            <input
              id="mobile"
              name="mobile"
              type="tel"
              dir="ltr"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="0912xxxxxxx"
              autoComplete="tel"
              disabled={loading}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-left outline-none transition-all focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              رمز عبور
            </label>

            <input
              id="password"
              name="password"
              type="password"
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="رمز عبور"
              autoComplete="current-password"
              disabled={loading}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-left outline-none transition-all focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-100"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-100 bg-red-50 p-3 text-center text-sm text-red-600"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-indigo-600 py-2.5 font-bold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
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
    () => localStorage.getItem("isAuthenticated") === "true",
  );

  const handleLogin = () => {
    setIsAuthenticated(true);
    toast.success("با موفقیت وارد شدید");
  };

  const handleLogout = () => {
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("userId");
    localStorage.removeItem("userMobile");

    setShowNewTask(false);
    setIsAuthenticated(false);
  };

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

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
    return (
      <>
        <ToastContainer
          position="top-center"
          autoClose={3000}
          rtl
          theme="colored"
        />

        <LoginScreen onLogin={handleLogin} />
      </>
    );
  }

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-surface-100 via-surface-50 to-indigo-50/30"
      dir="rtl"
    >
      <ToastContainer
        position="top-center"
        autoClose={3000}
        rtl
        theme="colored"
      />

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -right-40 -top-40 h-96 w-96 rounded-full bg-indigo-200/20 blur-3xl" />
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

      {showNewTask && (
        <TaskModal onClose={() => setShowNewTask(false)} />
      )}
    </div>
  );
}

export default App;
