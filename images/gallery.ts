/**
 * The Renderers page's pictures: each renderer draws every object type, laid out on a grid, as one
 * picture in the live column's frame. The page shows only the pictures, so their Source lives here and the build draws them.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { rendererNames } from "mariner-js";
import { GALLERY_FRAME, pictureName } from "../.vitepress/diagrams.ts";
import { SITE } from "../checks/lib.ts";

const COLUMNS = 9;
/** Units between neighbours: closer than this, the objects hide one another. */
const SPACING = 20;

/** The object types: every heading under Objects in the entity types page, which includes the plain shapes. */
export const objectTypes = (): string[] => {
  const types: string[] = [];
  let inObjects = false;
  for (const line of readFileSync(join(SITE, "syntax", "entity-types.md"), "utf8").split("\n")) {
    if (line.startsWith("## Objects")) inObjects = true;
    else if (line.startsWith("## Platforms")) inObjects = false;
    else if (inObjects && line.startsWith("### ")) types.push(line.slice(4).trim());
  }
  return types;
};

/** One renderer's picture Source: its header, then every object type on the grid. */
export const gallerySource = (renderer: string): string =>
  [
    `%%{ renderer: ${renderer} }%%`,
    ...objectTypes().map(
      (type, i) => `${type} ${type} "${type}" [at: ${(i % COLUMNS) * SPACING},${Math.floor(i / COLUMNS) * SPACING}]`,
    ),
  ].join("\n");

/** Every renderer's picture: its name in `public/diagrams`, and its Source. */
export const galleryPictures = (): { renderer: string; name: string; source: string }[] =>
  rendererNames().map((renderer) => {
    const source = gallerySource(renderer);
    return { renderer, name: pictureName(source, GALLERY_FRAME), source };
  });
