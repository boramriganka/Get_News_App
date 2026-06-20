import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [reactRouter()],
  // styled-components must be treated as a real dep during SSR so a single
  // instance is shared between server render and the collected stylesheet.
  ssr: {
    noExternal: ["styled-components"],
  },
});
