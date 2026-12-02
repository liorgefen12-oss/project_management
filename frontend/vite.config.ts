import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ command, mode }) => {
  // Ports and hosts come from frontend/.env ("" = load every variable, not only VITE_*).
  // Only VITE_* variables reach the browser through import.meta.env; these stay in the config.
  const envDir = fileURLToPath(new URL(".", import.meta.url)); // the frontend folder
  const env = loadEnv(mode, envDir, ""); //"" - tell Vite to load every variable in the file. By default it only loads variables that start with VITE_.

  // Only the dev server needs them; `vite build` (also in Docker, where .env is ignored) does not
  const required = ["FRONTEND_PORT", "FRONTEND_HOST", "BACKEND_HOST", "BACKEND_PORT"];
  const missing = required.filter((name) => !env[name]);
  if (command === "serve" && missing.length > 0) {
    throw new Error(
      `Missing ${missing.join(", ")} in frontend/.env (copy frontend/.env.example to frontend/.env)`,
    );
  }

  return {
    plugins: [react()],
    server: {
      host: true,
      allowedHosts: [env.FRONTEND_HOST], // the app's name from frontend/.env (e.g. bookstack.local)

      port: Number(env.FRONTEND_PORT), // 80 = the browser hides the port: http://bookstack.local
      strictPort: true, //if the frontend port is takem,  fail
      //instead of silently move to another port (which would be rejected by CORS)
      proxy: {
        "/api": {
          //Match requests starting with /api
          target: `http://${env.BACKEND_HOST}:${env.BACKEND_PORT}`, //retarget to the backend port
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ""),
          //backend endpoint routes dont have the "api" prefix, so it needs removing
        },
      },
    },
  };
});
