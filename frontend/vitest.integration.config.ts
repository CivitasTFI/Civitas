import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/integration/services/**/*.test.ts"],
    globalSetup: "./vitest.integration.setup.mjs",
  },
});
