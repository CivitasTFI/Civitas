import { configDefaults, defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config.ts";

export default defineConfig((env) =>
  mergeConfig(
    viteConfig(env),
    defineConfig({
      test: {
        environment: "jsdom",
        exclude: [...configDefaults.exclude, "src/services/tests/**/*.test.ts"],
        setupFiles: ["./src/test/setup.ts"],
      },
    })
  )
);
