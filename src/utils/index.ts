import { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";

/**
 * تبدیل تمامی ارقام انگلیسی در یک رشته یا عدد به ارقام فارسی
 */
export function toPersianDigits(
  input: string | number | null | undefined,
): string {
  if (input === null || input === undefined) return "";
  return String(input).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
}

/**
 * فرمت‌دهی تاریخ میلادی (ISO) به شمسی با تحلیل وضعیت سررسید و فارسی‌سازی اعداد
 * اصلاح شده برای جلوگیری از جابجایی عدد و متن در حالت RTL
 */
export function formatDueDate(iso: string | null): {
  label: string;
  color: string;
  icon: string;
} {
  if (!iso) return { label: "", color: "", icon: "" };

  // ساخت آبجکت تاریخ بر اساس موقعیت زمانی کاربر
  const targetDate = new Date(iso);
  const nowDate = new Date();

  // صفر کردن ساعت، دقیقه و ثانیه برای مقایسه دقیق روزها
  targetDate.setHours(0, 0, 0, 0);
  nowDate.setHours(0, 0, 0, 0);

  // محاسبه اختلاف روزها
  const diffTime = targetDate.getTime() - nowDate.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  // ساخت شیء DateObject شمسی برای فرمت‌دهی نهایی
  const jalaliDate = new DateObject({
    date: targetDate,
    calendar: persian,
    locale: persian_fa,
  });

  // استفاده از کاراکتر \u200f (RLM) برای اجبار مرورگر به رعایت ترتیب راست‌به‌چپ
  const rlm = "\u200f";

  // ۱. تاریخ گذشته
  if (diffDays < 0) {
    const absDays = Math.abs(diffDays);
    return {
      label:
        absDays === 1 ? "دیروز" : `${rlm}${toPersianDigits(absDays)} روز گذشته`,
      color: "text-red-600 bg-red-50 border-red-200/60",
      icon: "⚠️",
    };
  }

  // ۲. امروز
  if (diffDays === 0) {
    return {
      label: "امروز",
      color: "text-amber-600 bg-amber-50 border-amber-200/60",
      icon: "🔔",
    };
  }

  // ۳. فردا
  if (diffDays === 1) {
    return {
      label: "فردا",
      color: "text-orange-600 bg-orange-50 border-orange-200/60",
      icon: "⏰",
    };
  }

  // ۴. تا یک هفته آینده
  if (diffDays <= 7) {
    return {
      label: `${rlm}${toPersianDigits(diffDays)} روز دیگر`,
      color: "text-blue-600 bg-blue-50 border-blue-200/60",
      icon: "📅",
    };
  }

  // ۵. بیش از یک هفته (فرمت خروجی شمسی مانند: ۱۴۰۵/۰۴/۱۸)
  return {
    label: toPersianDigits(jalaliDate.format("YYYY/MM/DD")),
    color: "text-slate-500 bg-slate-50 border-slate-200/60",
    icon: "📅",
  };
}

/**
 * تولید شناسه یکتای تصادفی برای وظایف و برچسب‌ها
 */
export function generateId(): string {
  return Math.random().toString(36).slice(2, 9);
}

/**
 * پالت رنگی استاندارد و جذاب برای برچسب‌ها
 */
export const TAG_COLORS = [
  "#6366f1", // Indigo
  "#8b5cf6", // Violet
  "#ec4899", // Pink
  "#f59e0b", // Amber
  "#10b981", // Emerald
  "#ef4444", // Red
  "#3b82f6", // Blue
  "#14b8a6", // Teal
  "#f97316", // Orange
  "#84cc16", // Lime
];
