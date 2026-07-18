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

function App() {
  const [showNewTask, setShowNewTask] = useState(false);

  useEffect(() => {
    const checkSupabase = async () => {
      try {
        const { error } = await supabase.from("tasks").select("*").limit(1);

        if (error) throw error;
      } catch (err) {
        console.error("Supabase connection error:", err);
        toast.error(
          `خطا در اتصال به Supabase: ${
            err instanceof Error ? err.message : "خطای ناشناخته"
          }`,
        );
      }
    };

    const setupNotifications = async () => {
      try {
        const granted = await requestNotificationPermission();

        if (!granted) {
          toast.info("مجوز نوتیفیکیشن داده نشد");
          return;
        }

        await registerPushSubscription();
      } catch (err) {
        console.error("Notification setup error:", err);
      }
    };

    void checkSupabase();
    void setupNotifications();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-surface-100 via-surface-50 to-indigo-50/30">
      <ToastContainer
        position="top-center"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        rtl
        theme="colored"
      />

      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-brand-200/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-purple-200/20 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-100/10 blur-3xl" />
      </div>

      <div className="relative">
        <Header onNewTask={() => setShowNewTask(true)} />

        <main className="px-4 pb-6">
          <Board />
        </main>
      </div>

      {showNewTask && <TaskModal onClose={() => setShowNewTask(false)} />}
    </div>
  );
}

export default App;
