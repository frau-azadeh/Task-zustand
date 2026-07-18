import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ['pwa-192.png', 'pwa-512.png', 'favicon.ico', 'robots.txt'], // دارایی‌های ثابت را اینجا لیست کن
      manifest: {
        name: "مدیریت پروژه",
        short_name: "Task Board",
        description: "اپ مدیریت پروژه و تسک",
        theme_color: "#4355e6",
        background_color: "#ffffff",
        display: "standalone",
        orientation: "portrait",
        scope: "/",
        start_url: "/",
        lang: "fa",
        icons: [
          {
            src: "pwa-192.png", // اسلش اول را برداشتم تا در برخی مرورگرها بهتر شناسایی شود
            sizes: "192x192",
            type: "image/png",
            purpose: "any"
          },
          {
            src: "pwa-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any"
          },
          {
            src: "pwa-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable" // جدا کردن maskable برای اندروید بسیار مهم است
          }
        ],
      },
      // این بخش باعث می‌شود Service Worker در حالت توسعه هم تست شود
      devOptions: {
        enabled: true 
      }
    }),
  ],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
