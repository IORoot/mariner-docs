/**
 * Writes `guides/start-from-a-template.md`: every template in the playground's Library, with its picture,
 * its Source and a share link that opens it. The Sources are the library's own, so run this after they change:
 *
 *   node images/write-templates.mts     (MARINER_REPO, default ../mariner)
 *
 * Then run `pnpm images` for the new pictures.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deflateRawSync } from "node:zlib";
import { MARINER } from "../checks/lib.ts";

const PLAYGROUND = "https://marinerjs.com/playground/";
const src = join(MARINER, "packages/playground/src");

/** The templates in the Library's order. Read as text, because the module needs Vite's `?raw` imports. */
const templates = [...readFileSync(join(src, "templates.ts"), "utf8").matchAll(/\{ id: "(.+?)", name: "(.+?)"/g)].map(
  ([, id, name]) => ({ id: id!, name: name!, source: readFileSync(join(src, "templates", `${id}.mariner`), "utf8").trim() }),
);
if (!templates.length) throw new Error("no templates found in templates.ts");

/** The groups of the page, by template id. */
const groups: Record<string, string[]> = {
  "Homes and small networks": ["home-network", "nomad", "homelab"],
  "Businesses and sites": ["small-web-business", "medium-business", "large-business", "office-building", "site-to-site-vpn", "data-centre-rack"],
  "Web applications": ["web-server", "three-tier-web", "microservices", "serverless-api"],
  "Cloud providers": ["aws-web-app", "azure-web-app", "gcp-web-app"],
  "Containers and delivery": ["docker", "kubernetes", "ci-cd"],
  "Software and code": ["lamp-stack", "shop-code"],
};
const grouped = Object.values(groups).flat();
const stray = templates.filter(({ id }) => !grouped.includes(id)).map(({ id }) => id);
if (stray.length) throw new Error(`put ${stray.join(", ")} in a group`);

/** As the playground makes a share link: see `share.ts` there. */
const shareLink = (name: string, source: string) =>
  `${PLAYGROUND}#text=${deflateRawSync(source).toString("base64url")}&${new URLSearchParams({ name, renderer: "" })}`;

/** What the template's opening comment says it shows. */
const about = (source: string) => {
  const text = /^%% [^:]+: (.+)$/m.exec(source)?.[1];
  if (!text) throw new Error(`no opening comment in ${source.slice(0, 60)}`);
  return text[0]!.toUpperCase() + text.slice(1);
};

const section = (id: string) => {
  const { name, source } = templates.find((template) => template.id === id)!;
  return `### ${name}

${about(source)}

[Open in the playground](${shareLink(name, source)})

\`\`\`mariner-picture large
${source}
\`\`\`
`;
};

writeFileSync(
  new URL("../guides/start-from-a-template.md", import.meta.url),
  `# Start from a template

The playground has ${templates.length} finished diagrams to start from. This page shows them all, so that you can pick the one closest to what you want to draw.

**Open in the playground** opens the template as a diagram of your own. Nothing is saved until you change it. In the playground itself, the same templates are in the [Library](/guides/use-the-playground#the-library).

To change one:

1. Delete what you don't have. Click a thing in the diagram and press <kbd>Delete</kbd>, which also takes away its lines.
2. Rename what is left. Click it and type in the panel, or change the text in the Code tab.
3. Add what is missing from the Library.

To put one on your own page, copy its text from here. [Quick start](/quick-start/browser) shows where it goes.

${Object.entries(groups)
  .map(([title, ids]) => `## ${title}\n\n${ids.map(section).join("\n")}`)
  .join("\n")}`,
);
console.log("wrote", templates.length, "templates");
