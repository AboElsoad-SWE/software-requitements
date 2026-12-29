import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
export default defineConfig({
  root: "offline",
  plugins: [viteSingleFile()],
  build: { outDir: "../out/offline", emptyOutDir: true },
});
