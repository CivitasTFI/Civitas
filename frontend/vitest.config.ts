import { configDefaults, defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config.ts";

export default defineConfig((env) =>
  mergeConfig(
    viteConfig(env),
    defineConfig({
      test: {
        environment: "jsdom",
        include: ["tests/{unit,integration}/**/*.test.{ts,tsx}"],
        exclude: [...configDefaults.exclude, "tests/integration/services/**"],
        setupFiles: ["./tests/setup.ts"],
      },
    })
  )
);
