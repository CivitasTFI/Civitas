import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, fileURLToPath(new URL(".", import.meta.url)), "API_PROXY_");
  const target = env.API_PROXY_TARGET?.trim() || "http://localhost:3000";

  return {
    plugins: [react(), tailwindcss()],
    server: {
      host: "0.0.0.0",
      port: 5173,
      proxy: {
        "/api/": {
          target,
          changeOrigin: true,
        },
      },
      watch: {
        usePolling: true,
      },
    },
  };
});
