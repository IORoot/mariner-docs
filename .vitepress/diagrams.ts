/**
 * Shared by the build (the markdown plugin and the picture renderer): a diagram's picture is named by its Source.
 * A `large` picture (1280 x 800, for opening at full size) has a name of its own.
 */
import { createHash } from "node:crypto";

/** Whether a fence's info string after its language asks for the large picture. */
export const isLargeFence = (meta: string | null | undefined): boolean => /(^|\s)large(\s|$)/.test(meta ?? "");

export const pictureName = (source: string, large = false): string =>
  `${createHash("sha1")
    .update(`${large ? "large\n" : ""}${source.trim()}`)
    .digest("hex")
    .slice(0, 16)}.png`;
