import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Freebuff Web requires HMR to remain disabled and the dev server to bind 0.0.0.0.
export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    hmr: false,
    port: Number(process.env.PORT ?? 5173),
  },
});
