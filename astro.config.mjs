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
      theme: "catppuccin-mocha",
    },
    rehypePlugins: [
      [
        rehypeMermaid,
        {
          strategy: "inline-svg",
          colorScheme: "dark",
          mermaidConfig: {
            theme: "base",
            themeVariables: {
              fontFamily: "JetBrains Mono, monospace",
              background: "#1e1e2e",
              primaryColor: "#313244",
              primaryTextColor: "#cdd6f4",
              primaryBorderColor: "#89b4fa",
              secondaryColor: "#45475a",
              secondaryTextColor: "#cdd6f4",
              secondaryBorderColor: "#cba6f7",
              tertiaryColor: "#181825",
              tertiaryTextColor: "#cdd6f4",
              tertiaryBorderColor: "#45475a",
              lineColor: "#a6adc8",
              textColor: "#cdd6f4",
              mainBkg: "#313244",
              nodeBorder: "#89b4fa",
              clusterBkg: "#181825",
              clusterBorder: "#45475a",
              edgeLabelBackground: "#1e1e2e",
              noteBkgColor: "#f9e2af",
              noteTextColor: "#11111b",
              noteBorderColor: "#f9e2af",
            },
          },
        },
      ],
    ],
  },
});
