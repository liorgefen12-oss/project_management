import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  // Shared ports come from backend/.env ("" = load every variable, not only VITE_*).
  // Never expose these through import.meta.env; they include secrets.
  const env = loadEnv(mode, "../backend", "");
  const localHost = env.LOCAL_HOST || "localhost";

  return {
    plugins: [react()],
    server: {
      port: Number(env.FRONTEND_PORT || 5173), // also builds the backend's FRONTEND_ORIGIN
      strictPort: true, // fail instead of silently moving to another port (CORS would reject it)
      proxy: {
        "/api": {
          //Match requests starting with /api
          target: `http://${localHost}:${env.BACKEND_PORT || 3000}`, //retarget to the backend port
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ""),
          //backend endpoint routes dont have the "api" prefix, so it needs removing
        },
      },
    },
  };
});
