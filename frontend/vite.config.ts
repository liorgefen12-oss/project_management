import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  // Shared ports come from backend/.env ("" = load every variable, not only VITE_*).
  // Never expose these through import.meta.env; they include secrets.
  const env = loadEnv(mode, "../backend", ""); //"" - tell Vite to load every variable in the file. By default it only loads variables that start with VITE_.
  const host = env.APP_HOST;

  return {
    plugins: [react()],
    server: {
      host: true,
      allowedHosts: ["projects_management.local"],

      port: Number(env.FRONTEND_PORT), // builds the backend's FRONTEND_ORIGIN
      strictPort: true, //if the frontend port is takem,  fail
      //instead of silently move to another port (which would be rejected by CORS)
      proxy: {
        "/api": {
          //Match requests starting with /api
          target: `http://${host}:${env.BACKEND_PORT}`, //retarget to the backend port
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ""),
          //backend endpoint routes dont have the "api" prefix, so it needs removing
        },
      },
    },
  };
});
