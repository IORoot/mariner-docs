/**
 * Shared by the build (the markdown plugin and the picture renderer): each diagram's picture, named by its Source and
 * drawn in the shape of the live diagram's frame.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";

/** The frame a diagram's picture is drawn in, in px. */
export interface Frame {
  readonly width: number;
  readonly height: number;
}

/** A live diagram's frame, with the page's column at its widest. */
const FRAME: Frame = { width: 688, height: 400 };
/** The home page has no sidebar, so its column is wider. */
const HOME_WIDTH = 1152;
/** For pictures too dense to read small, which open at full size. */
export const LARGE_FRAME: Frame = { width: 1280, height: 800 };

/** The frame of a fence on a page: its info string after its language may say `large`, or a height such as `height=640px`. */
export const fenceFrame = (page: string, meta: string | null | undefined): Frame => {
  if (/(^|\s)large(\s|$)/.test(meta ?? "")) return LARGE_FRAME;
  const height = /(?:^|\s)height=(\d+)px(?:\s|$)/.exec(meta ?? "")?.[1];
  const width = page === "index.md" ? HOME_WIDTH : FRAME.width;
  return { width, height: height ? Number(height) : FRAME.height };
};

/** The name of a picture: its Source's, and its frame's where that isn't the usual one. */
export const pictureName = (source: string, frame: Frame): string => {
  const shape = `${frame.width}x${frame.height}\n`;
  const kind = frame === LARGE_FRAME ? "large\n" : shape === `${FRAME.width}x${FRAME.height}\n` ? "" : shape;
  return `${createHash("sha1").update(`${kind}${source.trim()}`).digest("hex").slice(0, 16)}.png`;
};

/** The colour behind a picture's diagram: that of its first pixel, which a PNG stores as it is. */
const groundOf = (name: string): string | undefined => {
  const path = new URL(`../public/diagrams/${name}`, import.meta.url);
  if (!existsSync(path)) return undefined;
  const png = readFileSync(path);
  const data: Buffer[] = [];
  for (let at = 8; at < png.length; at += 12 + png.readUInt32BE(at))
    if (png.toString("latin1", at + 4, at + 8) === "IDAT")
      data.push(png.subarray(at + 8, at + 8 + png.readUInt32BE(at)));
  return `#${inflateSync(Buffer.concat(data)).toString("hex", 1, 4)}`;
};

/**
 * The style that gives a live diagram's picture the live frame's height from the start, so that nothing on the page
 * moves as pictures load and live diagrams replace them. The picture's own colour fills what it leaves of the frame.
 */
export const pictureStyle = (name: string, { width, height }: Frame): string => {
  const ground = groundOf(name);
  // The page's rule for a picture that is as wide as the usual column would cut the sides off a wider one.
  const fit = width > FRAME.width ? ";object-fit:contain" : "";
  return `height:${height}px${ground ? `;background:${ground}` : ""}${fit}`;
};
