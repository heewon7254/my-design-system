import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

import { standaloneAssets } from "./standalone-assets.mjs";

export default defineConfig({
  base: "./",
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "react", test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
          ],
        },
      },
    },
  },
  plugins: [react(), standaloneAssets()],
});
