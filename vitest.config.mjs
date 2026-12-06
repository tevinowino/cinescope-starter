import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // Components are .js files containing JSX; only our own sources, never node_modules.
  oxc: { include: /\.(js|jsx)$/, exclude: /node_modules/, lang: "jsx", jsx: { runtime: "automatic" } },
  test: {
    environment: "node",
    include: ["lib/**/*.test.js", "components/**/*.test.jsx"],
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
});
