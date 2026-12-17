import react from "@vitejs/plugin-react";
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    conditions: ["source"],
  },
  define: {
    __COMMIT_HASH__: JSON.stringify("test"),
  },
  plugins: [react()],
  test: {
    environment: "jsdom",
    pool: "threads",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    exclude: [...configDefaults.exclude, "packages/**", "tests/e2e/**"],
  },
});
