import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import tagger from "@dhiwise/component-tagger";

// https://vitejs.dev/config/
export default defineConfig({
  build: {
    outDir: "build",
    chunkSizeWarningLimit: 2000,
  },
  plugins: [tsconfigPaths(), react(), tagger()],
  server: {
    port: 3000,               // changed from 4028 → 3000
    host: "0.0.0.0",
    strictPort: false,        // allow fallback if port is busy
    //allowedHosts: ['.amazonaws.com', '.builtwithrocket.new'],
    // Add this to serve index.html for all routes
    historyApiFallback: true,
  }
});