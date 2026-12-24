/**
 * Checks every live diagram on the built site as headless Chrome draws it, at desktop and phone widths: that it is
 * drawn, that nothing touches its frame's edge, that it is centred, and that it stays so when its frame changes size. It measures the canvas's pixels and the
 * labels' boxes, and knows nothing of how the site chose the camera.
 *
 *   pnpm check:diagrams                      builds the site, then checks every page
 *   node images/diagrams.ts syntax/links     checks only these pages, as last built
 */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { serve } from "vitepress";
import { DIST, filesUnder, read, SITE } from "../checks/lib.ts";
import { sleep, type Tab, withChrome } from "./chrome.ts";

const WIDTHS = { desktop: 1280, phone: 390 };
/** Tabs at work at once: more than this and they wait for the graphics card. */
const TABS = 4;
/** The least room, in px, between the diagram and its frame's edge. */
const MARGIN = 4;
/** How far off centre a diagram may be, as a share of its frame. */
const OFF_CENTRE = 0.05;

/** The page whose second diagram, a wide one, has its frame resized. */
const RESIZED = "syntax/links.html";

/** What is drawn in one frame, in px from its top left. */
interface Measured {
  readonly source: string;
  readonly frame: { readonly width: number; readonly height: number };
  /** The box round all that is drawn, labels included. Absent if nothing is. */
  readonly box?: { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number };
}

/**
 * Runs in the page before its own scripts. The canvas keeps its pixels so that they can be read, and draws no lines
 * or points, which leaves out the grid behind the diagram.
 */
const prepare = () => {
  const getContext = HTMLCanvasElement.prototype.getContext as (kind: string, options?: object) => any;
  (HTMLCanvasElement.prototype as any).getContext = function (this: HTMLCanvasElement, kind: string, options?: object) {
    return getContext.call(this, kind, kind === "webgl2" ? { ...options, preserveDrawingBuffer: true } : options);
  };
  for (const name of ["drawArrays", "drawElements"] as const) {
    const draw = WebGL2RenderingContext.prototype[name] as (...args: number[]) => void;
    WebGL2RenderingContext.prototype[name] = function (this: WebGL2RenderingContext, mode: number, ...rest: number[]) {
      if (mode >= this.TRIANGLES) draw.call(this, mode, ...rest);
    };
  }
};

/** Runs in the page: scrolls to a diagram, waits until it stands still, and measures it. */
const measure = async (index: number, scroll = true): Promise<Measured> => {
  const holder = document.querySelectorAll<HTMLElement>(".mariner-live")[index]!;
  const source = holder.closest(".mariner-example")?.querySelector("code")?.textContent ?? "";

  const look = (): Measured => {
    const canvas = holder.querySelector("canvas");
    const frame = (holder.querySelector("div.mariner") ?? holder).getBoundingClientRect();
    const size = { width: frame.width, height: frame.height };
    if (!canvas?.width || !canvas.height) return { source, frame: size };
    const copy = new OffscreenCanvas(canvas.width, canvas.height);
    const context = copy.getContext("2d", { willReadFrequently: true })!;
    context.drawImage(canvas, 0, 0);
    const pixels = new Uint32Array(context.getImageData(0, 0, copy.width, copy.height).data.buffer);
    const { width, height } = copy;

    // The background is the commonest colour round the edge.
    const seen = new Map<number, number>();
    const edge = (at: number) => seen.set(pixels[at]!, (seen.get(pixels[at]!) ?? 0) + 1);
    for (let x = 0; x < width; x++) [x, (height - 1) * width + x].forEach(edge);
    for (let y = 0; y < height; y++) [y * width, y * width + width - 1].forEach(edge);
    const background = [...seen].sort((a, b) => b[1] - a[1])[0]![0];
    const apart = (colour: number, shift: number) =>
      Math.abs(((colour >> shift) & 255) - ((background >> shift) & 255)) > 24;

    let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const colour = pixels[y * width + x]!;
        if (colour === background || !(apart(colour, 0) || apart(colour, 8) || apart(colour, 16))) continue;
        left = Math.min(left, x);
        right = Math.max(right, x + 1);
        top = Math.min(top, y);
        bottom = y + 1;
      }
    }
    if (left === Infinity) return { source, frame: size };
    // The canvas may be larger than its frame by part of a pixel, or drawn with fewer.
    const shown = canvas.getBoundingClientRect();
    const scale = shown.width / width;
    [left, right] = [left, right].map((x) => x * scale + shown.left - frame.left) as [number, number];
    [top, bottom] = [top, bottom].map((y) => y * scale + shown.top - frame.top) as [number, number];

    for (const label of holder.querySelectorAll<HTMLElement>('[data-mariner="label"]')) {
      if (label.style.opacity === "0") continue;
      const at = label.getBoundingClientRect();
      left = Math.min(left, at.left - frame.left);
      right = Math.max(right, at.right - frame.left);
      top = Math.min(top, at.top - frame.top);
      bottom = Math.max(bottom, at.bottom - frame.top);
    }
    return { source, frame: size, box: { left, top, right, bottom } };
  };

  // Still when four looks in a row are alike: the font, icons and camera arrive after the first drawing.
  let last = look();
  for (let alike = 0, tries = 0; alike < 3 && tries < 150; tries++) {
    // Each time, as pictures that load above it push it down the page.
    if (scroll) holder.scrollIntoView({ block: "center", behavior: "instant" });
    await new Promise((resolve) => setTimeout(resolve, 60));
    const next = look();
    alike = next.box && JSON.stringify(next) === JSON.stringify(last) ? alike + 1 : 0;
    last = next;
  }
  return last;
};

const resize = (tab: Tab, width: number) =>
  tab.send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: false });

const open = async (tab: Tab, url: string, width: number) => {
  await resize(tab, width);
  await tab.send("Page.navigate", { url });
  for (let i = 0; i < 200; i++) {
    // Not the page before it, and with its diagrams there.
    if (await tab.evaluate(`location.href === ${JSON.stringify(url)} && document.readyState === "complete"`)) return;
    await sleep(50);
  }
  throw new Error(`${url} did not load`);
};

const measureIn = (tab: Tab, index: number, scroll = true): Promise<Measured> =>
  tab.evaluate(`(${measure})(${index}, ${scroll})`);

/** What is wrong with a diagram's place in its frame. */
const problems = ({ source, frame, box }: Measured): string[] => {
  if (!box) return ["nothing is drawn"];
  // A camera saved in the diagram's own Header says where to look, so its place is its author's choice.
  if (/%%\{[^}]*\bcamera:/.test(source)) return [];
  const found: string[] = [];
  const room = { left: box.left, top: box.top, right: frame.width - box.right, bottom: frame.height - box.bottom };
  const touching = Object.entries(room).filter(([, px]) => px < MARGIN);
  if (touching.length) found.push(`touches the ${touching.map(([side]) => side).join(", ")} of its frame`);
  const across = (room.left - room.right) / 2 / frame.width;
  const down = (room.top - room.bottom) / 2 / frame.height;
  if (Math.max(Math.abs(across), Math.abs(down)) > OFF_CENTRE)
    found.push(`is off centre by ${Math.round(across * 100)}% across, ${Math.round(down * 100)}% down`);
  return found;
};

/**
 * What is wrong when the frame of a page's second diagram narrows from a desktop's to a phone's: it should fit again,
 * unless the reader has moved it, and then it should be left as it is.
 */
const resizeProblems = async (tab: Tab, url: string): Promise<string[]> => {
  const found: string[] = [];
  const canvas = `document.querySelectorAll(".mariner-live")[1].querySelector("canvas")`;
  for (const isMoved of [false, true]) {
    await open(tab, url, WIDTHS.desktop);
    let before = await measureIn(tab, 1);
    if (isMoved) {
      const [x, y] = await tab.evaluate(
        `(({ left, top }) => [left + 200, top + 200])(${canvas}.getBoundingClientRect())`,
      );
      const mouse = (type: string, dx: number) =>
        tab.send("Input.dispatchMouseEvent", { type, x: x + dx, y, button: "left", buttons: 1, clickCount: 1 });
      await mouse("mousePressed", 0);
      await mouse("mouseMoved", 40);
      await mouse("mouseReleased", 40);
      const after = await measureIn(tab, 1);
      if (after.box?.left === before.box?.left) found.push("doesn't move when it is dragged");
      before = after;
    }
    await tab.evaluate(`${canvas}.isSame = true`);
    await resize(tab, WIDTHS.phone);
    const after = await measureIn(tab, 1);
    if (!(await tab.evaluate(`${canvas}.isSame === true`))) found.push("is drawn afresh when its frame narrows");
    if (!isMoved) found.push(...problems(after).map((problem) => `${problem} once its frame narrows`));
    // As tall as it was, so at the same zoom.
    else if (Math.abs(after.box!.bottom - before.box!.bottom) > 1 || Math.abs(after.box!.top - before.box!.top) > 1)
      found.push("loses the reader's view when its frame narrows");
  }
  return found;
};

const only = process.argv.slice(2);
const pages = filesUnder(DIST, [".html"])
  .map((path) => ({ page: path.slice(DIST.length + 1), count: read(path).split('class="mariner-live"').length - 1 }))
  .filter(({ page, count }) => count > 0 && (!only.length || only.includes(page.replace(/\.html$/, ""))));
if (!pages.length) throw new Error(existsSync(DIST) ? "no such page has a live diagram" : "build the site first");

const started = performance.now();
const base = process.env.SITE_BASE ?? "/";
const server = await serve({ root: SITE, port: Number(process.env.PORT ?? 5300) });
const origin = `http://localhost:${(server.server.address() as { port: number }).port}${base}`;
let checked = 0;
const failures: string[] = [];

await withChrome(async (openTab) => {
  /** A stretch of a page's diagrams at one width: a long page is shared between tabs. */
  const jobs = pages.flatMap(({ page, count }) =>
    Object.entries(WIDTHS).flatMap(([name, width]) =>
      Array.from({ length: Math.ceil(count / 12) }, (_, i) => ({
        page,
        name,
        width,
        from: i * 12,
        to: Math.min(count, (i + 1) * 12),
      })),
    ),
  );
  const resized = pages.some(({ page }) => page === RESIZED);
  // The longest first, so that none is left running alone at the end.
  jobs.sort((a, b) => b.to - b.from - (a.to - a.from));
  await Promise.all(
    Array.from({ length: TABS }, async (_, number) => {
      const tab = await openTab();
      await tab.send("Page.enable");
      await tab.send("Page.addScriptToEvaluateOnNewDocument", { source: `(${prepare})()` });
      // Finished and still: an animated diagram isn't typed out, and traffic doesn't move.
      await tab.send("Emulation.setEmulatedMedia", {
        features: [{ name: "prefers-reduced-motion", value: "reduce" }],
      });
      if (resized && number === 0) {
        for (const problem of await resizeProblems(tab, `${origin}${RESIZED}`))
          failures.push(`${RESIZED}, diagram 2 ${problem}`);
      }
      for (let job = jobs.shift(); job; job = jobs.shift()) {
        await open(tab, `${origin}${job.page}`, job.width);
        for (let index = job.from; index < job.to; index++) {
          const measured = await measureIn(tab, index);
          checked++;
          if (process.env.VERBOSE) console.log(job.page, job.name, index + 1, JSON.stringify(measured));
          for (const problem of problems(measured))
            failures.push(`${job.page} at ${job.name} width, diagram ${index + 1} ${problem}`);
        }
      }
    }),
  );
}).finally(() => server.server.close());

for (const failure of failures.sort()) console.log(`FAIL ${failure}`);
const seconds = Math.round((performance.now() - started) / 1000);
console.log(`diagrams: ${checked} checked on ${pages.length} pages in ${seconds} s, ${failures.length} problems`);
process.exit(failures.length ? 1 : 0);
