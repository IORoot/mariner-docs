/**
 * Makes the picture of each `mariner` block in the docs that has none yet, in
 * `public/diagrams`. Pictures are named by their Source, so an edited diagram gets a new
 * one and the old one is left for `git` to show as removed. Commit the pictures: CI
 * checks they exist and does not draw them, so it needs no browser.
 *
 *   pnpm images        draws the missing pictures (needs Chrome; set CHROME to pick one)
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Camera } from "mariner-js";
import { createServer } from "vite";
import { fenceFrame, type Frame, GALLERY_FRAME, pictureName } from "../.vitepress/diagrams.ts";
import { markdownPages, parseMarkdown, read, SITE, walk, type MdNode } from "../checks/lib.ts";
import { sleep, type Tab, withChrome } from "./chrome.ts";
import { galleryPictures } from "./gallery.ts";
import type { Picture } from "./render.ts";

const PUBLIC = join(SITE, "public", "diagrams");

/** One picture to draw: its Source, and the frame to draw it in. */
export interface Request {
  readonly source: string;
  readonly frame: Frame;
  /** The Source that the camera is framed on, if not this one: for the steps of a diagram being built. */
  readonly framedBy?: string;
  /** A closer or further zoom than the one that fits. */
  readonly zoom?: number;
  /** The angle to look from, if not the usual one. */
  readonly camera?: Partial<Camera>;
}

/** The Source of every `mariner` and `mariner-picture` block in the docs, by picture name. */
export const sources = (): Map<string, Request> => {
  const found = new Map<string, Request>();
  // The Renderers page's pictures are not in a fence, so they come from their own module.
  for (const { name, source } of galleryPictures()) found.set(name, { source, frame: GALLERY_FRAME });
  for (const page of markdownPages()) {
    walk(parseMarkdown(read(join(SITE, page))), (node: MdNode) => {
      const kind = node.lang?.trim().split(/\s+/)[0];
      if (node.type === "code" && (kind === "mariner" || kind === "mariner-picture")) {
        const source = (node.value ?? "").trim();
        const frame = fenceFrame(page, node.meta);
        found.set(pictureName(source, frame), { source, frame });
      }
    });
  }
  return found;
};

/** Tabs drawing at once: each picture takes a few seconds, as its traffic has to get going. */
const TABS = 4;
/** How much of a picture's width is kept clear for the level switcher, in px. */
const SWITCHER = 340;

const drawMissing = async (missing: [string, Request][]): Promise<string[]> => {
  const server = await createServer({
    root: join(SITE, "images"),
    logLevel: "error",
    server: { port: 5198, strictPort: false },
  });
  await server.listen();
  const url = server.resolvedUrls!.local[0]!;
  const failures: string[] = [];
  mkdirSync(PUBLIC, { recursive: true });
  const draw = async ({ send, evaluate }: Tab) => {
    const open = async (size: Frame) => {
      await send("Emulation.setDeviceMetricsOverride", { ...size, deviceScaleFactor: 1, mobile: false });
      await send("Page.navigate", { url });
      for (let i = 0; i < 200 && (await evaluate("typeof window.draw")) !== "function"; i++) await sleep(100);
    };
    // Wide enough for the gallery picture (688 x 800) to be drawn whole.
    const usual = { width: 1400, height: 900 };
    await open(usual);
    for (let next = missing.shift(); next; next = missing.shift()) {
      const [name, request] = next;
      // A diagram with levels is photographed on the page, as its level switcher is not part of an exported picture.
      if (/^level /m.test(request.source)) {
        const { width, height } = request.frame;
        await open(request.frame);
        const room = { width: width - SWITCHER, height };
        await evaluate(
          `window.stage(${JSON.stringify(request.source)}, ${JSON.stringify(room)}, [${SWITCHER / 2}, 0])`,
        );
        await sleep(3000);
        const { data } = await send("Page.captureScreenshot", { format: "png" });
        writeFileSync(join(PUBLIC, name), Buffer.from(data, "base64"));
        await open(usual);
        continue;
      }
      const result: Picture = await evaluate(`window.draw(${JSON.stringify(request)})`);
      if ("error" in result)
        failures.push(`${name} (${JSON.stringify(request.source.split("\n")[0])}): ${result.error}`);
      else writeFileSync(join(PUBLIC, name), Buffer.from(result.png.replace(/^data:image\/png;base64,/, ""), "base64"));
    }
  };
  await withChrome((openTab) =>
    Promise.all(Array.from({ length: Math.min(TABS, missing.length) }, async () => draw(await openTab()))),
  ).finally(() => server.close());
  return failures;
};

if (import.meta.main) {
  const missing = [...sources()].filter(([name]) => !existsSync(join(PUBLIC, name)));
  if (missing.length === 0) console.log("pictures: all present");
  else {
    console.log(`pictures: drawing ${missing.length}`);
    const failures = await drawMissing(missing);
    for (const failure of failures) console.log(`FAIL ${failure}`);
    if (failures.length) process.exit(1);
  }
}
