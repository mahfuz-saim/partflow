import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: false,
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.ts"],
    pool: "forks",
    poolOptions: {
      forks: { singleFork: true }
    },
    fileParallelism: false,
    env: {
      DATABASE_URL: "file:./test.db"
    }
  }
});
