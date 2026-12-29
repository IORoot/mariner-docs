/** What the two checks of the built site in headless Chrome share: its pages, a server, tabs, and how ink is found. */
import { existsSync } from "node:fs";
import { serve } from "vitepress";
import { DIST, filesUnder, read, SITE } from "../checks/lib.ts";
import { sleep, type Tab, withChrome } from "./chrome.ts";

export const PHONE = 390;
/** Tabs at work at once: more than this and they wait for the graphics card. */
const TABS = 4;
/** Diagrams that one tab checks at a time, so that a long page is shared between tabs. */
const STRETCH = 12;

export interface Box {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

/**
 * Runs in a page: what is drawn in a picture, over the commonest colour round its edge. `ink` is 1 for each pixel that
 * isn't that background, and `left` is infinite if there is none.
 */
export const inkOf = (pixels: Uint32Array, width: number, height: number) => {
  const seen = new Map<number, number>();
  const edge = (at: number) => seen.set(pixels[at]!, (seen.get(pixels[at]!) ?? 0) + 1);
  for (let x = 0; x < width; x++) [x, (height - 1) * width + x].forEach(edge);
  for (let y = 0; y < height; y++) [y * width, y * width + width - 1].forEach(edge);
  const background = [...seen].sort((a, b) => b[1] - a[1])[0]![0];
  const apart = (colour: number, shift: number) =>
    Math.abs(((colour >> shift) & 255) - ((background >> shift) & 255)) > 24;

  const ink = new Uint8Array(width * height);
  const box = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const colour = pixels[y * width + x]!;
      if (colour === background || !(apart(colour, 0) || apart(colour, 8) || apart(colour, 16))) continue;
      ink[y * width + x] = 1;
      box.left = Math.min(box.left, x);
      box.right = Math.max(box.right, x + 1);
      box.top = Math.min(box.top, y);
      box.bottom = y + 1;
    }
  }
  return { background, ink, box };
};

export const open = async (tab: Tab, url: string, width: number) => {
  // Tall enough that an 800 px gallery diagram, scrolled to the centre, sits below the nav.
  await tab.send("Emulation.setDeviceMetricsOverride", { width, height: 1000, deviceScaleFactor: 1, mobile: false });
  // Away first, as going to another heading of the same page doesn't load it.
  await tab.send("Page.navigate", { url: "about:blank" });
  await tab.send("Page.navigate", { url });
  for (let i = 0; i < 400; i++) {
    if (await tab.evaluate(`location.href === ${JSON.stringify(url)} && document.readyState === "complete"`)) return;
    await sleep(50);
  }
  throw new Error(`${url} did not load`);
};

/** Makes a tab's line slow, with nothing cached, or as it was. `latency` is in ms and `speed` in bytes a second. */
export const setLine = async (tab: Tab, line?: { readonly latency: number; readonly speed: number }) => {
  const { latency, speed } = line ?? { latency: 0, speed: -1 };
  await tab.send("Network.enable");
  await tab.send("Network.setCacheDisabled", { cacheDisabled: line !== undefined });
  const throughput = { downloadThroughput: speed, uploadThroughput: speed };
  await tab.send("Network.emulateNetworkConditions", { offline: false, latency, ...throughput });
};

/** A page with live diagrams, by its file in the built site. */
export interface Page {
  readonly page: string;
  /** Each live diagram's picture. */
  readonly pictures: readonly string[];
  readonly lastHeading: string | undefined;
}

/** A stretch of a page's diagrams, up to `to`. */
export interface Stretch extends Page {
  readonly from: number;
  readonly to: number;
}

interface Site {
  /** The pages with live diagrams: all, or those named on the command line. */
  readonly pages: readonly Page[];
  readonly stretches: readonly Stretch[];
  /** The address that a page's file is served under. */
  readonly origin: string;
  /** What is wrong, to add to. */
  readonly failures: string[];
  /** Shares jobs out between tabs. `setUp` readies one of them, with `openTab`, and gives what does a job in it. */
  share<T>(
    jobs: readonly T[],
    setUp: (openTab: () => Promise<Tab>) => Promise<(job: T) => Promise<void>>,
    /** How many jobs run at once, if not the usual number. */
    atOnce?: number,
  ): Promise<void>;
}

/** Serves the built site to a check, says what it found, and ends. `check` returns how many diagrams it looked at. */
export const checkSite = async (name: string, check: (site: Site) => Promise<number>): Promise<never> => {
  const only = process.argv.slice(2);
  const pages = filesUnder(DIST, [".html"])
    .map((path): Page => {
      const html = read(path);
      return {
        page: path.slice(DIST.length + 1),
        pictures: [...html.matchAll(/class="mariner-live">.*?\/diagrams\/(\w+\.png)/g)].map((match) => match[1]!),
        lastHeading: [...html.matchAll(/<h[23] id="([^"]+)"/g)].at(-1)?.[1],
      };
    })
    .filter(
      ({ page, pictures }) => pictures.length > 0 && (!only.length || only.includes(page.replace(/\.html$/, ""))),
    );
  if (!pages.length) throw new Error(existsSync(DIST) ? "no such page has a live diagram" : "build the site first");
  const stretches = pages.flatMap((page) =>
    Array.from({ length: Math.ceil(page.pictures.length / STRETCH) }, (_, i) => ({
      ...page,
      from: i * STRETCH,
      to: Math.min(page.pictures.length, (i + 1) * STRETCH),
    })),
  );

  const started = performance.now();
  const server = await serve({ root: SITE, port: 0 });
  const { port } = server.server.address() as { port: number };
  const origin = `http://localhost:${port}${process.env.SITE_BASE ?? "/"}`;
  const failures: string[] = [];
  const count = await withChrome((openTab) =>
    check({
      pages,
      stretches,
      origin,
      failures,
      async share(jobs, setUp, atOnce = TABS) {
        const left = [...jobs];
        await Promise.all(
          Array.from({ length: atOnce }, async () => {
            const work = await setUp(openTab);
            for (let job = left.shift(); job; job = left.shift()) await work(job);
          }),
        );
      },
    }),
  ).finally(() => server.server.close());

  for (const failure of failures.sort()) console.log(`FAIL ${failure}`);
  const seconds = Math.round((performance.now() - started) / 1000);
  console.log(`${name}: ${count} checked on ${pages.length} pages in ${seconds} s, ${failures.length} problems`);
  process.exit(failures.length ? 1 : 0);
};
