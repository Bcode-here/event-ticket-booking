import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        env: { DATABASE_URL: "file:./test.db", JWT_SECRET: "test-only-secret" },
        globalSetup: "./tests/globalSetup.ts",
        fileParallelism: false,
    },
});