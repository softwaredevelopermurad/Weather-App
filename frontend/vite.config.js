// 📁 frontend/vite.config.js

// ============================================================
//  VITE AYARLARI
// ------------------------------------------------------------
//  react()       — JSX və React Fast Refresh (dəyişiklik dərhal görünür)
//  tailwindcss() — Tailwind CSS v4. Ayrıca tailwind.config.js və postcss.config.js
//                  lazım deyil: tema index.css-dəki @theme blokundadır.
// ============================================================

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
});