import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"], //all tests files in src, ending in test.ts
    setupFiles: ["./src/tests/setup.ts"], //what to run before tests
    fileParallelism: false, //one file at a time
  },
});
