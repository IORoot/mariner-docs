import { defineConfig } from "vitepress";
import { marinerMarkdown } from "./mariner-markdown.ts";

// Quick starts first, then Learn, Guides and Reference.
export default defineConfig({
  // The path the site is served from: `/` locally, `/<repo>/` on a project Pages site.
  base: process.env.SITE_BASE ?? "/",
  // The specs and plans under docs/ are for the work, not the site.
  srcExclude: ["docs/**"],
  // esbuild reads the root tsconfig, whose ES2024 target its version does not know.
  vite: { esbuild: { tsconfigRaw: { compilerOptions: { target: "es2022" } } } },
  title: "mariner.js",
  description: "Isometric infrastructure diagrams from text",
  // Dead links to pages fail the build. Anchors are checked by checks/links.ts,
  // because VitePress does not check them (spike S2).
  ignoreDeadLinks: false,
  themeConfig: {
    nav: [
      { text: "Quick start", link: "/quick-start/browser" },
      { text: "Learn", link: "/learn/" },
      { text: "Guides", link: "/guides/run-the-playground" },
      { text: "Reference", link: "/reference/mariner" },
    ],
    sidebar: [
      {
        text: "Quick start",
        items: [
          { text: "On a web page", link: "/quick-start/browser" },
          { text: "With remark", link: "/quick-start/remark" },
          { text: "With markdown-it", link: "/quick-start/markdown-it" },
          { text: "Live updates", link: "/quick-start/live-updates" },
        ],
      },
      {
        text: "Learn",
        items: [
          { text: "Introduction", link: "/learn/" },
          { text: "From text to picture", link: "/learn/from-text-to-picture" },
          { text: "What is in a diagram", link: "/learn/what-is-in-a-diagram" },
          { text: "Kinds of thing", link: "/learn/kinds-of-thing" },
          { text: "What is written about a thing", link: "/learn/what-is-written" },
          { text: "Live data", link: "/learn/live-data" },
          { text: "Looking and changing", link: "/learn/looking-and-changing" },
        ],
      },
      {
        text: "Guides",
        items: [
          { text: "Run the playground locally", link: "/guides/run-the-playground" },
          { text: "Connect an AI to the playground over MCP", link: "/guides/connect-an-ai-over-mcp" },
          { text: "Send live values to a diagram", link: "/guides/send-live-values" },
          { text: "Set how a diagram looks", link: "/guides/set-how-a-diagram-looks" },
        ],
      },
      {
        text: "Reference",
        items: [
          { text: "mariner", link: "/reference/mariner" },
          { text: "mariner/remark", link: "/reference/remark" },
          { text: "mariner/markdown-it", link: "/reference/markdown-it" },
          { text: "mariner/update-server", link: "/reference/update-server" },
          { text: "Block language", link: "/reference/block-language" },
          {
            text: "Diagram language",
            collapsed: false,
            items: [
              { text: "Overview", link: "/reference/diagrams/" },
              { text: "Syntax", link: "/reference/diagrams/syntax" },
              { text: "Nodes", link: "/reference/diagrams/nodes" },
              { text: "Entity types", link: "/reference/diagrams/entity-types" },
              { text: "Platforms", link: "/reference/diagrams/platforms" },
              { text: "Links", link: "/reference/diagrams/links" },
              { text: "Traffic", link: "/reference/diagrams/traffic" },
              { text: "Icons", link: "/reference/diagrams/icons" },
              { text: "Colours", link: "/reference/diagrams/colours" },
              { text: "Placement", link: "/reference/diagrams/placement" },
              { text: "Header", link: "/reference/diagrams/header" },
              { text: "Renderers", link: "/reference/diagrams/renderers" },
              { text: "Live values", link: "/reference/diagrams/live-values" },
              { text: "Editing", link: "/reference/diagrams/editing" },
              { text: "Errors", link: "/reference/diagrams/errors" },
            ],
          },
          { text: "Environment variables", link: "/reference/environment" },
        ],
      },
    ],
  },
  markdown: {
    config: (md) => {
      marinerMarkdown(md);
      // Spike S4: a `ts fold=1-4` fence keeps its range as data-fold on the <pre>.
      const fence = md.renderer.rules.fence!;
      md.renderer.rules.fence = (tokens, idx, opts, env, self) => {
        const html = fence(tokens, idx, opts, env, self);
        const match = /fold=(\d+)-(\d+)/.exec(tokens[idx]!.info);
        return match ? html.replace("<pre", `<pre data-fold="${match[1]}-${match[2]}"`) : html;
      };
    },
  },
});
