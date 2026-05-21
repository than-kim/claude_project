import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    globals: true,
    passWithNoTests: true,
    exclude: [".claude/worktrees/**", "node_modules/**", "e2e/**"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
      // Next.js' "server-only" marker throws by default; stub it out in tests so server
      // modules can be imported under jsdom/node without Next's bundler rewriting it.
      "server-only": path.resolve(__dirname, "node_modules/server-only/empty.js"),
    },
  },
});
