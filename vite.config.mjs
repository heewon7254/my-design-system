import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

import { standaloneAssets } from "./standalone-assets.mjs";

export default defineConfig(({ command, isPreview }) => ({
  base: command === "build" || isPreview ? "/my-design-system/" : "/",
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "component-examples", test: /\.css\?raw$/ },
            { name: "daypicker", test: /[\\/]node_modules[\\/](@daypicker|date-fns)[\\/]/ },
            { name: "react", test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
          ],
        },
      },
    },
  },
  plugins: [react(), standaloneAssets()],
}));
