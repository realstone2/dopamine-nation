import { defineConfig } from "vitest/config";
import { resolve } from "path";

export default defineConfig({
  resolve: {
    alias: {
      "@": resolve(__dirname, "src"),
    },
  },
  test: {
    environment: "node",
    testTimeout: 30000,
    hookTimeout: 30000,
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
    exclude: ["src/__tests__/e2e/**"],
    coverage: {
      provider: "v8",
      include: [
        "src/features/**/lib/**",
        "src/features/**/api/**",
        "src/shared/lib/**",
      ],
      exclude: [
        "src/**/*.d.ts",
        "src/shared/ui/**",
        "src/shared/api/**",
      ],
    },
  },
});
