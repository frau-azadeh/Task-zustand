import { useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

export default function Login() {
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!mobile.trim() || !password.trim()) {
      setError("شماره موبایل و رمز عبور را وارد کنید.");
      return;
    }

    try {
      setLoading(true);

      const { data, error } = await supabase.rpc("login_app_user", {
        p_mobile: mobile.trim(),
        p_password: password,
      });

      if (error) throw error;

      console.log("login rpc data:", data);

      // استخراج مقدار پاسخ؛ در صورتی که دیتای خروجی آرایه باشد آن را به صورت آبجکت برمی‌داریم
      const responseData = Array.isArray(data) ? data[0] : data;

      if (!responseData?.success || !responseData?.user_id) {
        setError("شماره موبایل یا رمز عبور اشتباه است.");
        return;
      }

      // تمیزکاری نهایی UUID دریافتی برای جلوگیری از هرگونه کاراکتر اضافی یا اسپیس
      const cleanedUserId = String(responseData.user_id).trim();

      // ذخیره‌سازی در LocalStorage برای همگام‌سازی بین دیوایس‌ها
      localStorage.setItem("isAuthenticated", "true");
      localStorage.setItem("userId", cleanedUserId);
      localStorage.setItem("userMobile", mobile.trim());

      console.log("User successfully synced and verified with ID:", cleanedUserId);

      window.location.href = "/";
    } catch (err) {
      console.error("Login error:", err);
      setError("ورود ناموفق بود. دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4" dir="rtl">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-lg p-6">
        <h1 className="text-2xl font-bold text-center mb-6">ورود</h1>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm mb-1 text-right">شماره موبایل</label>
            <input
              type="text"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="09122764435"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 text-left"
              autoComplete="tel"
              dir="ltr"
            />
          </div>

          <div>
            <label className="block text-sm mb-1 text-right">رمز عبور</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="رمز عبور"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 text-left"
              autoComplete="current-password"
              dir="ltr"
            />
          </div>

          {error && (
            <div className="text-red-500 text-sm text-center font-medium">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 text-white py-2 font-medium hover:bg-blue-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "در حال ورود..." : "ورود"}
          </button>
        </form>
      </div>
    </div>
  );
}
