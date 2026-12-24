/**
 * Checks each still picture against the live diagram that takes its place, on the built site in headless Chrome: that
 * the frame keeps its height, at desktop and phone widths, that at a desktop's both draw the diagram in the same
 * place, and that a link to a heading lands on it. A picture it names is out of date: delete it and run `pnpm images`.
 *
 *   pnpm check:stills                      builds the site, then checks every page
 *   node images/stills.ts syntax/links     checks only these pages, as last built
 */
import { existsSync } from "node:fs";
import { serve } from "vitepress";
import { DIST, filesUnder, read, SITE } from "../checks/lib.ts";
import { sleep, type Tab, withChrome } from "./chrome.ts";

/** Wide enough for the page's column to be at its widest, which is what the pictures are drawn for. */
const DESKTOP = 1440;
const PHONE = 390;
const TABS = 4;
/**
 * How far, in px, a side of the diagram may move when the live one replaces its picture. Some objects have moving
 * parts, and the labels on a picture shown smaller than it was drawn are smaller too: between them they come to 11.
 */
const MOVE = 12;
/** The links to headings that are followed, besides the last on each page. */
const HEADINGS = ["syntax/entity-types.html#text", "syntax/entity-types.html#subnet"];

interface Box {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

/** Runs in a page: the box round what is drawn in a screenshot, over the commonest colour at its edge. */
const boxOf = async (png: string): Promise<Box> => {
  const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
  const { width, height } = image;
  const context = new OffscreenCanvas(width, height).getContext("2d")!;
  context.drawImage(image, 0, 0);
  const { data } = context.getImageData(0, 0, width, height);
  const seen = new Map<string, number>();
  for (let i = 0; i < width * height; i++) {
    const [x, y] = [i % width, Math.floor(i / width)];
    if (x > 0 && y > 0 && x < width - 1 && y < height - 1) continue;
    const colour = data.slice(i * 4, i * 4 + 3).join();
    seen.set(colour, (seen.get(colour) ?? 0) + 1);
  }
  const ground = [...seen]
    .sort((a, b) => b[1] - a[1])[0]![0]
    .split(",")
    .map(Number);
  const box = { left: width, top: height, right: 0, bottom: 0 };
  for (let i = 0; i < width * height; i++) {
    if (ground.every((value, channel) => Math.abs(data[i * 4 + channel]! - value) <= 24)) continue;
    const [x, y] = [i % width, Math.floor(i / width)];
    box.left = Math.min(box.left, x);
    box.right = Math.max(box.right, x + 1);
    box.top = Math.min(box.top, y);
    box.bottom = Math.max(box.bottom, y + 1);
  }
  return box;
};

const open = async (tab: Tab, url: string, width: number, hasScripts: boolean) => {
  await tab.send("Emulation.setDeviceMetricsOverride", { width, height: 1000, deviceScaleFactor: 1, mobile: false });
  await tab.send("Emulation.setScriptExecutionDisabled", { value: !hasScripts });
  // Away first, as going to another heading of the same page doesn't load it.
  await tab.send("Page.navigate", { url: "about:blank" });
  await tab.send("Page.navigate", { url });
  for (let i = 0; i < 400; i++) {
    if (await tab.evaluate(`location.href === ${JSON.stringify(url)} && document.readyState === "complete"`)) return;
    await sleep(50);
  }
  throw new Error(`${url} did not load`);
};

/** A diagram's frame, on the page. */
const frameOf = (tab: Tab, index: number): Promise<{ x: number; y: number; width: number; height: number }> =>
  tab.evaluate(`(() => {
    const { left, top, width, height } = document.querySelectorAll(".mariner-live")[${index}].getBoundingClientRect();
    return { x: left + scrollX, y: top + scrollY, width, height };
  })()`);

const shoot = async (tab: Tab, index: number): Promise<string> =>
  (
    await tab.send("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: true,
      clip: { ...(await frameOf(tab, index)), scale: 1 },
    })
  ).data;

/** Scrolls to a diagram and waits until the live one is there. */
const show = async (tab: Tab, index: number): Promise<void> => {
  const holder = `document.querySelectorAll(".mariner-live")[${index}]`;
  // Mariner's own button isn't part of the picture.
  await tab.evaluate(
    `document.head.insertAdjacentHTML("beforeend", "<style>.mariner-live button{display:none}</style>")`,
  );
  for (let i = 0; i < 200; i++) {
    await tab.evaluate(`${holder}.scrollIntoView({ block: "center", behavior: "instant" })`);
    if (await tab.evaluate(`Boolean(${holder}.querySelector("canvas"))`)) break;
    await sleep(50);
  }
};

/** The live diagram, once it stands still. */
const shootLive = async (tab: Tab, index: number): Promise<string> => {
  let last = "";
  for (let alike = 0, tries = 0; alike < 3 && tries < 60; tries++) {
    await sleep(60);
    const next = await shoot(tab, index);
    alike = next === last ? alike + 1 : 0;
    last = next;
  }
  return last;
};

const only = process.argv.slice(2);
const pages = filesUnder(DIST, [".html"])
  .map((path) => ({ page: path.slice(DIST.length + 1), html: read(path) }))
  .map(({ page, html }) => ({
    page,
    pictures: [...html.matchAll(/class="mariner-live">.*?\/diagrams\/(\w+\.png)/g)].map((match) => match[1]!),
    lastHeading: [...html.matchAll(/<h[23] id="([^"]+)"/g)].at(-1)?.[1],
  }))
  .filter(({ page, pictures }) => pictures.length > 0 && (!only.length || only.includes(page.replace(/\.html$/, ""))));
if (!pages.length) throw new Error(existsSync(DIST) ? "no such page has a live diagram" : "build the site first");

const started = performance.now();
const server = await serve({ root: SITE, port: Number(process.env.PORT ?? 5600) });
const origin = `http://localhost:${(server.server.address() as { port: number }).port}${process.env.SITE_BASE ?? "/"}`;
const failures: string[] = [];
let compared = 0;

/** Compares a stretch of a page's diagrams at one width. */
const compare = async (tab: Tab, page: string, pictures: string[], from: number, width: number) => {
  const range = pictures.map((_, i) => i).slice(from, from + 12);
  await open(tab, origin + page, width, false);
  const stills = new Map<number, { png: string; height: number }>();
  for (const index of range)
    stills.set(index, {
      png: width === DESKTOP ? await shoot(tab, index) : "",
      height: (await frameOf(tab, index)).height,
    });
  await open(tab, origin + page, width, true);
  for (const index of range) {
    await show(tab, index);
    const still = stills.get(index)!;
    const name = `${page} at ${width} px, diagram ${index + 1} (${pictures[index]})`;
    const { height } = await frameOf(tab, index);
    if (height !== still.height) failures.push(`${name} changes height from ${still.height} to ${height}`);
    compared++;
    if (width !== DESKTOP) continue;
    const png = await shootLive(tab, index);
    const [was, is]: Box[] = await tab.evaluate(
      `(async (boxOf) => [await boxOf("${still.png}"), await boxOf("${png}")])(${boxOf})`,
    );
    const moved = (["left", "top", "right", "bottom"] as const).map((side) => is![side] - was![side]);
    if (process.env.VERBOSE) console.log(name, "moves left, top, right, bottom:", moved.join(" "), JSON.stringify(is));
    if (moved.some((px) => Math.abs(px) > MOVE)) failures.push(`${name} moves by ${moved.join(", ")} px`);
  }
};

/** Follows a link to a heading, on a slow line with nothing cached, and looks once the page has settled. */
const follow = async (tab: Tab, link: string, width: number) => {
  await tab.send("Network.enable");
  await tab.send("Network.setCacheDisabled", { cacheDisabled: true });
  const line = { offline: false, latency: 40, downloadThroughput: 1_000_000, uploadThroughput: 1_000_000 };
  await tab.send("Network.emulateNetworkConditions", line);
  await open(tab, origin + link, width, true);
  await sleep(4000);
  const { top, isEnd } = await tab.evaluate(`({
    top: document.getElementById(${JSON.stringify(link.split("#")[1])}).getBoundingClientRect().top,
    isEnd: scrollY + innerHeight >= document.documentElement.scrollHeight - 2,
  })`);
  if (process.env.VERBOSE) console.log(`${link} at ${width} px: heading ${Math.round(top)} px down`);
  if (top < 0 || (top > 200 && !isEnd) || top > 1000)
    failures.push(`${link} at ${width} px lands ${Math.round(top)} px away from its heading`);
  await tab.send("Network.setCacheDisabled", { cacheDisabled: false });
  await tab.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 0,
    downloadThroughput: -1,
    uploadThroughput: -1,
  });
};

await withChrome(async (openTab) => {
  const links = [
    ...HEADINGS.filter((link) => pages.some(({ page }) => link.startsWith(page))),
    ...pages.flatMap(({ page, lastHeading }) => (lastHeading ? [`${page}#${lastHeading}`] : [])),
  ];
  const jobs = [DESKTOP, PHONE].flatMap((width) => [
    ...pages.flatMap(({ page, pictures }) =>
      Array.from(
        { length: Math.ceil(pictures.length / 12) },
        (_, i) => (tab: Tab) => compare(tab, page, pictures, i * 12, width),
      ),
    ),
    ...links.map((link) => (tab: Tab) => follow(tab, link, width)),
  ]);
  await Promise.all(
    Array.from({ length: TABS }, async () => {
      const tab = await openTab();
      await tab.send("Page.enable");
      // Finished and still: an animated diagram isn't typed out, and traffic doesn't move.
      const features = [{ name: "prefers-reduced-motion", value: "reduce" }];
      await tab.send("Emulation.setEmulatedMedia", { features });
      for (let job = jobs.shift(); job; job = jobs.shift()) await job(tab);
    }),
  );
}).finally(() => server.server.close());

for (const failure of failures.sort()) console.log(`FAIL ${failure}`);
const seconds = Math.round((performance.now() - started) / 1000);
console.log(`stills: ${compared} compared on ${pages.length} pages in ${seconds} s, ${failures.length} problems`);
process.exit(failures.length ? 1 : 0);
