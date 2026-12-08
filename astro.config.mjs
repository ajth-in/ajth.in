import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://ajth.in",
  markdown: {
    smartypants: false,
    shikiConfig: {
      theme: "monokai",
    },
  },
});
