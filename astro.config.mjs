import { defineConfig } from "astro/config";
import rehypeMermaid from "rehype-mermaid";

export default defineConfig({
  site: "https://ajth.in",
  markdown: {
    smartypants: false,
    syntaxHighlight: {
      type: "shiki",
      excludeLangs: ["mermaid"],
    },
    shikiConfig: {
      theme: "monokai",
    },
    rehypePlugins: [
      [
        rehypeMermaid,
        {
          strategy: "inline-svg",
          colorScheme: "dark",
          mermaidConfig: {
            theme: "dark",
            themeVariables: {
              fontFamily: "JetBrains Mono, monospace",
            },
          },
        },
      ],
    ],
  },
});
