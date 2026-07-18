import { useEffect, useState } from "react";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Header } from "./components/UI/Header";
import { Board } from "./components/Board/Board";
import { TaskModal } from "./components/Modal/TaskModal";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

const supabase: SupabaseClient = createClient(supabaseUrl, supabaseKey);

function App() {
  const [showNewTask, setShowNewTask] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<
    "loading" | "connected" | "error"
  >("loading");
  const [connectionMessage, setConnectionMessage] = useState("");
  const [taskCount, setTaskCount] = useState<number | null>(null);

  useEffect(() => {
    const checkSupabase = async () => {
      try {
        const { data, error } = await supabase.from("tasks").select("*");

        if (error) {
          throw error;
        }

        setTaskCount(data?.length ?? 0);
        setConnectionStatus("connected");
        setConnectionMessage("Supabase connected successfully.");
      } catch (err) {
        console.error("Supabase connection error:", err);
        setConnectionStatus("error");
        setConnectionMessage(
          err instanceof Error ? err.message : "Unknown connection error",
        );

        toast.error(
          `خطا در اتصال به Supabase: ${
            err instanceof Error ? err.message : "خطای ناشناخته"
          }`,
        );
      }
    };

    void checkSupabase();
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
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-brand-200/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-200/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-100/10 rounded-full blur-3xl" />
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
