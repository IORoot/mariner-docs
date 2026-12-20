/** Shared by the build (the markdown plugin and the picture renderer): a diagram's picture is named by its Source. */
import { createHash } from "node:crypto";

export const pictureName = (source: string): string =>
  `${createHash("sha1").update(source.trim()).digest("hex").slice(0, 16)}.png`;
