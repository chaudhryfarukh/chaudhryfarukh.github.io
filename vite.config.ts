import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Relative paths, so the build works from any address or folder.
// Three.js is about 550 kB before compression. It loads on its own, after the text is on screen.
export default defineConfig({ base: "./", plugins: [react()], build: { chunkSizeWarningLimit: 600, assetsInlineLimit: 0 } });
