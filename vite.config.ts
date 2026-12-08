import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The React app lives in web/; the production build goes to dist/ (Netlify's publish directory).
export default defineConfig({
  root: "web",
  plugins: [react()],
  build: { outDir: "../dist", emptyOutDir: true },
});
