import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/services/tests/**/*.test.ts"],
    globalSetup: "./vitest.integration.setup.mjs",
  },
});
