import { readFileSync } from "node:fs";
import { defineConfig } from "vitepress";
import { marinerMarkdown } from "./mariner-markdown.ts";
import { marinerSource } from "./mariner-grammar.ts";
import { navIcons } from "./nav-icons.ts";

// The library version shown in the header and on the home page, read from the installed package.
const marinerVersion = (
  JSON.parse(readFileSync(new URL("../node_modules/mariner-js/package.json", import.meta.url), "utf8")) as {
    version: string;
  }
).version;

// Quick start, Syntax, Renderers, Learn, Guides, Live data, API, Agents, Extend, Reference, Changelog: one section each,
// then the other projects.
const base = process.env.SITE_BASE ?? "/";

const pitch = "Isometric infrastructure diagrams with live data, from code";
// What a shared link shows. The sites that show it need full addresses.
const site = "https://marinerjs.com/";

export default defineConfig({
  // The path the site is served from: `/` locally, `/<repo>/` on a project Pages site.
  base,
  // The specs and plans under docs/ are for the work, not the site.
  srcExclude: ["docs/**", "CLAUDE.md", "CHANGELOG.md"],
  // esbuild reads the root tsconfig, whose ES2024 target its version does not know.
  vite: {
    // The port `pnpm dev` serves on.
    server: { port: 5177 },
    esbuild: { tsconfigRaw: { compilerOptions: { target: "es2022" } } },
    define: { __MARINER_VERSION__: JSON.stringify(marinerVersion) },
  },
  title: "mariner.js",
  description: pitch,
  // Starts in dark mode; a reader can still switch to light, and the choice is kept.
  appearance: "dark",
  head: [
    ["link", { rel: "icon", href: `${base}favicon.svg`, type: "image/svg+xml" }],
    ["link", { rel: "icon", href: `${base}favicon-32.png`, type: "image/png", sizes: "32x32" }],
    ["link", { rel: "apple-touch-icon", href: `${base}apple-touch-icon.png` }],
    ["meta", { name: "theme-color", content: "#16303C" }],
    ["script", { src: `${base}ga.js` }],
  ],
  transformHead: ({ title, description }) => [
    ["meta", { property: "og:type", content: "website" }],
    ["meta", { property: "og:site_name", content: "mariner.js" }],
    ["meta", { property: "og:title", content: title }],
    ["meta", { property: "og:description", content: description }],
    ["meta", { property: "og:image", content: `${site}home/share.png` }],
    ["meta", { property: "og:image:width", content: "1200" }],
    ["meta", { property: "og:image:height", content: "630" }],
    [
      "meta",
      { property: "og:image:alt", content: "A homelab drawn in 3D, with live CPU, memory and disk values" },
    ],
    ["meta", { name: "twitter:card", content: "summary_large_image" }],
  ],
  // Dead links to pages fail the build. Anchors are checked by checks/links.ts,
  // because VitePress does not check them (spike S2).
  ignoreDeadLinks: false,
  themeConfig: {
    // VitePress's own search, with its index built into the site: no service to sign up to.
    search: { provider: "local" },
    logo: { light: "/logo.svg", dark: "/logo-dark.svg", alt: "mariner.js" },
    nav: [
      // Drawn as an icon in the bar (custom.css); the mobile menu shows the name too.
      { text: "GitHub", link: "https://github.com/IORoot/mariner.js", noIcon: true },
      { text: "Docs", link: "/syntax/" },
      // The playground is a separate app built into the site, not a docs page, so the link is the full address.
      { text: "Playground", link: "https://marinerjs.com/playground/" },
    ],
    sidebar: [
      { text: `${navIcons["Key features"]}Key features`, link: "/features" },
      {
        text: `${navIcons["Quick start"]}Quick start`,
        collapsed: true,
        items: [
          { text: "Start here", link: "/quick-start/" },
          { text: "On a web page", link: "/quick-start/browser" },
          { text: "In React", link: "/quick-start/react" },
          { text: "In Astro", link: "/quick-start/astro" },
          { text: "In Docusaurus", link: "/quick-start/docusaurus" },
          { text: "With remark", link: "/quick-start/remark" },
          { text: "With markdown-it", link: "/quick-start/markdown-it" },
          { text: "Live updates", link: "/quick-start/live-updates" },
        ],
      },
      {
        text: `${navIcons.Syntax}Syntax`,
        collapsed: true,
        items: [
          { text: "Overview", link: "/syntax/" },
          { text: "Statements", link: "/syntax/statements" },
          { text: "Nodes", link: "/syntax/nodes" },
          { text: "Entity types", link: "/syntax/entity-types" },
          { text: "Platforms", link: "/syntax/platforms" },
          { text: "Links", link: "/syntax/links" },
          { text: "Traffic", link: "/syntax/traffic" },
          { text: "Icons", link: "/syntax/icons" },
          { text: "Colours", link: "/syntax/colours" },
          { text: "Placement", link: "/syntax/placement" },
          { text: "Header", link: "/syntax/header" },
          { text: "Editing", link: "/syntax/editing" },
          { text: "Errors", link: "/syntax/errors" },
        ],
      },
      {
        text: `${navIcons.Renderers}Renderers`,
        collapsed: true,
        items: [
          { text: "Overview", link: "/renderers/" },
          { text: "iso-pixel", link: "/renderers/#iso-pixel" },
          { text: "iso-lowpoly", link: "/renderers/#iso-lowpoly" },
          { text: "colour-pencil", link: "/renderers/#colour-pencil" },
          { text: "minimal", link: "/renderers/#minimal" },
          { text: "tech", link: "/renderers/#tech" },
          { text: "storybook", link: "/renderers/#storybook" },
          { text: "anime", link: "/renderers/#anime" },
          { text: "clean", link: "/renderers/#clean" },
          { text: "duotone", link: "/renderers/#duotone" },
          { text: "scifi", link: "/renderers/#scifi" },
          { text: "biodome", link: "/renderers/#biodome" },
          { text: "standard", link: "/renderers/#standard" },
        ],
      },
      {
        text: `${navIcons.Learn}Learn`,
        collapsed: true,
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
        text: `${navIcons.Guides}Guides`,
        collapsed: true,
        items: [
          { text: "Use the playground", link: "/guides/use-the-playground" },
          { text: "Run the playground locally", link: "/guides/run-the-playground" },
          { text: "Start from a template", link: "/guides/start-from-a-template" },
          { text: "Set how a diagram looks", link: "/guides/set-how-a-diagram-looks" },
          { text: "Draw a software stack", link: "/guides/draw-a-software-stack" },
          { text: "Draw how code is laid out", link: "/guides/draw-the-layout-of-code" },
          { text: "Draw a database", link: "/guides/draw-a-database" },
          { text: "Draw a system of services", link: "/guides/draw-a-system-of-services" },
          { text: "Draw a cloud application", link: "/guides/draw-a-cloud-application" },
          { text: "Draw a Kubernetes cluster", link: "/guides/draw-a-kubernetes-cluster" },
          { text: "Draw a large infrastructure", link: "/guides/draw-a-large-infrastructure" },
          { text: "Link diagrams together", link: "/guides/link-diagrams-together" },
          { text: "Speed up large diagrams", link: "/guides/speed-up-large-diagrams" },
          { text: "Make diagrams accessible", link: "/guides/make-diagrams-accessible" },
          { text: "Fix a problem", link: "/guides/fix-a-problem" },
        ],
      },
      {
        text: `${navIcons["Live data"]}Live data`,
        collapsed: true,
        items: [
          { text: "Overview", link: "/live-data/" },
          { text: "Send values", link: "/live-data/send-values" },
          { text: "Poller", link: "/live-data/poller" },
          { text: "node_exporter", link: "/live-data/node-exporter" },
          { text: "Update server", link: "/live-data/update-server" },
          { text: "Values in a diagram", link: "/live-data/values" },
        ],
      },
      {
        text: `${navIcons.API}API`,
        collapsed: true,
        items: [
          { text: "Overview", link: "/api/" },
          { text: "JavaScript API", link: "/api/javascript" },
          { text: "Update API", link: "/api/update-api" },
          { text: "MCP API", link: "/api/mcp" },
        ],
      },
      {
        text: `${navIcons.Agents}Agents`,
        collapsed: true,
        items: [
          { text: "Overview", link: "/agents/" },
          { text: "Connect an AI over MCP", link: "/agents/connect-over-mcp" },
          { text: "MCP tools", link: "/agents/mcp-tools" },
          { text: "MCP settings", link: "/agents/mcp-settings" },
        ],
      },
      {
        text: `${navIcons.Extend}Extend`,
        collapsed: true,
        items: [
          { text: "Overview", link: "/extend/" },
          { text: "Add entity types", link: "/extend/entity-types" },
          { text: "Add icons and colours", link: "/extend/icons-and-colours" },
          { text: "Write a renderer", link: "/extend/write-a-renderer" },
          { text: "Contribute to the library", link: "/extend/contribute" },
        ],
      },
      {
        text: `${navIcons.Reference}Reference`,
        collapsed: true,
        items: [
          { text: "mariner-js", link: "/reference/mariner" },
          { text: "mariner-js/remark", link: "/reference/remark" },
          { text: "mariner-js/markdown-it", link: "/reference/markdown-it" },
          { text: "mariner-js/update-server", link: "/reference/update-server" },
          { text: "Block language", link: "/reference/block-language" },
          { text: "Environment variables", link: "/reference/environment" },
        ],
      },
      {
        text: `${navIcons.Changelog}Changelog`,
        collapsed: true,
        items: [
          { text: "mariner.js", link: "/changelog/" },
          { text: "Documentation", link: "/changelog/documentation" },
        ],
      },
      {
        text: `${navIcons["Other projects"]}Other projects`,
        collapsed: true,
        items: [
          { text: "Mariner for Grafana", link: "https://ioroot.github.io/mariner-grafana/" },
          { text: "Mariner poller", link: "https://ioroot.github.io/mariner-poller/" },
          { text: "Mariner importer", link: "https://ioroot.github.io/mariner-importer/" },
          { text: "Mariner viewer", link: "https://ioroot.github.io/mariner-viewer/" },
          { text: "Mariner for Obsidian", link: "https://ioroot.github.io/mariner-obsidian/" },
          { text: "Mariner in Obsidian community plugins", link: "https://community.obsidian.md/plugins/mariner" },
        ],
      },
    ],
  },
  markdown: {
    // Highlights the Source of each diagram in the code shown beside it.
    languages: [marinerSource],
    config: (md) => {
      marinerMarkdown(md);
      // Inline code is shown as written: without this, Vue would run a live data template's `{{cpu}}`.
      const code = md.renderer.rules.code_inline!;
      md.renderer.rules.code_inline = (tokens, idx, opts, env, self) => {
        tokens[idx]!.attrSet("v-pre", "");
        return code(tokens, idx, opts, env, self);
      };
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
