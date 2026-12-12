import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        env: { DATABASE_URL: "file:./test.db", JWT_SECRET: "test-only-secret" },
        globalSetup: "./tests/globalSetup.ts",
        fileParallelism: false,
        coverage: {
            provider: "v8",
            include: ["src/**/*.ts"],
            exclude: ["src/server.ts", "src/seed.ts", "src/makeAdmin.ts"],
        },
    },
});