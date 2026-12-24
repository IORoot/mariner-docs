/**
 * Writes `renderers/index.md`: one live diagram per renderer, each with its one-sentence look.
 * The Source comes from `gallery.ts`, so run this after changing the gallery:
 *
 *   node images/write-renderers.mts
 */
import { writeFileSync } from "node:fs";
import { GALLERY_FRAME, pictureStyle } from "../.vitepress/diagrams.ts";
import { galleryPictures } from "./gallery.ts";

const looks: Record<string, string> = {
  "iso-pixel": "Voxel models in the palette's colours, with big outlined pixels and cables.",
  "iso-lowpoly": "Rounded shapes at full resolution, lit, with soft shadows.",
  "colour-pencil": "Ink line art with hatched shading, drawn in coloured pencil on paper.",
  minimal: "A flat vector illustration with few colours, three tones and thin dark outlines.",
  tech: "Smooth, glossy white hardware on a pale board, lit softly with violet and blue light.",
  storybook: "A hand-inked picture book: cottages on square tiles of land, between pale paths.",
  anime: "Hand-inked, chunky machines in flat cel colour, with lilac shadows.",
  clean: "A clean 3D-model look: warm greys and off-white, muted steel blue, no outlines, soft contact shadows.",
  duotone: "Two colours only: a yellow world, lit hard, with dark marks for conveyors and cartons.",
  scifi: "Crowded sci-fi machinery in teal and seafoam plating, cream casings and glowing screens, inked over slate.",
  biodome: "A greenhouse habitat on white: rounded pods, portholes, turquoise water and soft leaves.",
  standard: "A technical diagram for real use: conventional symbols, light grey cases, one accent colour per category, and thin dark outlines.",
};

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const pictures = galleryPictures();
const missing = pictures.filter((p) => !looks[p.renderer]).map((p) => p.renderer);
if (missing.length) throw new Error(`no description for ${missing.join(", ")}`);

const out: string[] = [];
out.push(`# Renderers

A renderer is the look a diagram is drawn in. It is chosen by the header line, \`%%{ renderer: name }%%\`, and when there is no header the diagram is drawn with \`standard\`. The idea is explained in [Renderer](/learn/from-text-to-picture#renderer) in Learn, and the names are listed by [\`rendererNames\`](/reference/mariner#rendererNames).

Each diagram below draws every object type in one renderer, so the looks can be compared at a glance. Each one is drawn when it scrolls into view. Its full-size picture is linked under it.

Four renderers were removed in mariner-js 0.4.1, and a diagram that names one now shows \`Unknown renderer\`. Name another in its place: \`colour-pencil\` for \`sketch\`, \`duotone\` for \`cobalt\`, \`iso-pixel\` for \`gameboy\`, or any you like for \`specimen\`.

## The renderers

${pictures.map((p) => `- [${p.renderer}](#${p.renderer})`).join("\n")}
`);
for (const { renderer, name, source } of pictures) {
  const src = `/diagrams/${name}`;
  out.push(`## ${renderer}

${looks[renderer]}

<div class="mariner-example" v-pre>
<div class="mariner-live"><img class="mariner-picture" src="${src}" alt="Every object type in the ${renderer} renderer" loading="lazy" style="${pictureStyle(source, GALLERY_FRAME)}"><pre class="mariner" data-height="800px">${escape(source)}</pre></div>
</div>

<a class="mariner-full-link" href="${src}" target="_blank" rel="noopener">Full-size picture</a>
`);
}
writeFileSync(new URL("../renderers/index.md", import.meta.url), out.join("\n"));
console.log("wrote", pictures.length, "renderers");
