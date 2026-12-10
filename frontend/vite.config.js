import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const packageName = id.split("/node_modules/")[1]?.split("/")[0];
          if (["leaflet", "react-leaflet"].includes(packageName)) return "map";
          if (packageName === "recharts" || packageName?.startsWith("d3-") || ["victory-vendor", "react-smooth"].includes(packageName)) return "charts";
          if (["react", "react-dom", "react-router", "react-router-dom", "scheduler"].includes(packageName)) return "framework";
          return undefined;
        },
      },
    },
  },
});
