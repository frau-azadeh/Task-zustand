import { useEffect, useState, type FormEvent } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { Header } from "./components/UI/Header";
import { Board } from "./components/Board/Board";
import { TaskModal } from "./components/Modal/TaskModal";
import { useStore } from "./store";
import {
  registerPushSubscription,
  requestNotificationPermission,
} from "./utils/notifications";
import { supabase } from "@/utils/supabase";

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
    const normalizedPassword = password.trim();

    if (!normalizedMobile || !normalizedPassword) {
      setError("شماره موبایل و رمز عبور را وارد کنید.");
      return;
    }

    try {
      setLoading(true);

      const { data, error: rpcError } = await supabase.rpc("login_app_user", {
        p_mobile: normalizedMobile,
        p_password: normalizedPassword,
      });

      if (rpcError) throw rpcError;

      const loginResult = data as LoginResponse | null;

      if (!loginResult?.success || !loginResult.user_id) {
        setError("شماره موبایل یا رمز عبور اشتباه است.");
        return;
      }

      const cleanedUserId = String(loginResult.user_id).trim();

      localStorage.setItem("isAuthenticated", "true");
      localStorage.setItem("userId", cleanedUserId);
      localStorage.setItem("userMobile", normalizedMobile);

      onLogin();
      toast.success("با موفقیت وارد شدید");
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
          مدیریت تسک ها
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

const mapDbTaskToTask = (row: any) => ({
  ...row,
  id: String(row.id),
  title: row.title ?? row.name ?? "",
  description: row.description ?? "",
  columnId: row.column_id ?? row.columnId ?? "todo",
  priority: row.priority ?? "medium",
  tags: Array.isArray(row.tags) ? row.tags : [],
  dueDate: row.due_date ?? row.dueDate ?? null,
  checklist: Array.isArray(row.checklist) ? row.checklist : [],
  reminderEnabled: row.reminder_enabled ?? row.reminderEnabled ?? true,
  reminderTime: String(row.reminder_time ?? row.reminderTime ?? "08:00").slice(
    0,
    5,
  ),
  reminderSentFor: row.reminder_sent_for ?? row.reminderSentFor ?? null,
  createdAt: row.created_at ?? row.createdAt ?? new Date().toISOString(),
  updatedAt: row.updated_at ?? row.updatedAt ?? new Date().toISOString(),
  order: typeof row.order === "number" ? row.order : Number(row.order ?? 0),
});

const mapDbTagToTag = (row: any) => ({
  ...row,
  id: String(row.id),
  name: row.name ?? row.title ?? "",
  color: row.color ?? "bg-slate-200",
  order: typeof row.order === "number" ? row.order : Number(row.order ?? 0),
});

function App() {
  const [showNewTask, setShowNewTask] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => localStorage.getItem("isAuthenticated") === "true",
  );
  const [syncing, setSyncing] = useState(false);

  const { setTasks, setTags } = useStore() as {
    setTasks?: (tasks: any[]) => void;
    setTags?: (tags: any[]) => void;
  };

  const fetchUserData = async () => {
    const userId = localStorage.getItem("userId")?.trim();
    if (!userId) return;

    try {
      setSyncing(true);

      // 1) تسک‌ها
      const { data: tasksData, error: tasksError } = await supabase
        .from("tasks")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (tasksError) throw tasksError;

      if (tasksData) {
        setTasks?.(tasksData.map(mapDbTaskToTask));
      }

      // 2) تگ‌ها
      const { data: tagsData, error: tagsError } = await supabase
        .from("tags")
        .select("*")
        .eq("user_id", userId);

      if (!tagsError && tagsData) {
        setTags?.(tagsData.map(mapDbTagToTag));
      }
    } catch (error) {
      console.error("Sync error:", error);
    } finally {
      setSyncing(false);
    }
  };

  const handleLogin = async () => {
    setIsAuthenticated(true);
    await fetchUserData();
  };

  const handleLogout = () => {
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("userId");
    localStorage.removeItem("userMobile");

    setShowNewTask(false);
    setIsAuthenticated(false);
  };

  useEffect(() => {
    if (!isAuthenticated) return;

    void fetchUserData();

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

  useEffect(() => {
    const handleFocusOrVisible = () => {
      if (
        localStorage.getItem("isAuthenticated") === "true" &&
        document.visibilityState === "visible"
      ) {
        void fetchUserData();
      }
    };

    window.addEventListener("focus", handleFocusOrVisible);
    document.addEventListener("visibilitychange", handleFocusOrVisible);

    return () => {
      window.removeEventListener("focus", handleFocusOrVisible);
      document.removeEventListener("visibilitychange", handleFocusOrVisible);
    };
  }, []);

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
          {syncing ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500">
              <div className="mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-indigo-600" />
              در حال دریافت اطلاعات...
            </div>
          ) : (
            <Board />
          )}
        </main>
      </div>

      {showNewTask && <TaskModal onClose={() => setShowNewTask(false)} />}
    </div>
  );
}

export default App;
