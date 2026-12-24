/**
 * Checks each still picture against the live diagram that takes its place, on the built site in headless Chrome: that
 * the frame keeps its height, at desktop and phone widths, that at a desktop's both draw the diagram in the same
 * place, and that a link to a heading lands on it. A picture it names is out of date: delete it and run `pnpm images`.
 *
 *   pnpm check:stills                      builds the site, then checks every page
 *   node images/stills.ts syntax/links     checks only these pages, as last built
 */
import { sleep, type Tab } from "./chrome.ts";
import { type Box, checkSite, inkOf, open, PHONE, setLine, type Stretch } from "./site.ts";

/** Wide enough for the page's column to be at its widest, which is what the pictures are drawn for. */
const DESKTOP = 1440;
/**
 * How far, in px, a side of the diagram may move when the live one replaces its picture. Some objects have moving
 * parts, and the labels on a picture shown smaller than it was drawn are smaller too: between them they come to 11.
 */
const MOVE = 12;
/** The links to headings that are followed, besides the last on each page. */
const HEADINGS = ["syntax/entity-types.html#text", "syntax/entity-types.html#subnet"];

/** Runs in a page: the box round what is drawn in a screenshot. */
const boxOf = async (png: string): Promise<Box> => {
  const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
  const { width, height } = image;
  const context = new OffscreenCanvas(width, height).getContext("2d")!;
  context.drawImage(image, 0, 0);
  return inkOf(new Uint32Array(context.getImageData(0, 0, width, height).data.buffer), width, height).box;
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

await checkSite("stills", async ({ pages, stretches, origin, failures, share }) => {
  let compared = 0;

  /** Compares a stretch of a page's diagrams at one width. */
  const compare = async (tab: Tab, { page, pictures, from, to }: Stretch, width: number) => {
    const range = pictures.map((_, i) => i).slice(from, to);
    await tab.send("Emulation.setScriptExecutionDisabled", { value: true });
    await open(tab, origin + page, width);
    const stills = new Map<number, { png: string; height: number }>();
    for (const index of range)
      stills.set(index, {
        png: width === DESKTOP ? await shoot(tab, index) : "",
        height: (await frameOf(tab, index)).height,
      });
    await tab.send("Emulation.setScriptExecutionDisabled", { value: false });
    await open(tab, origin + page, width);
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
        `(async () => {
          const inkOf = ${inkOf};
          const boxOf = ${boxOf};
          return [await boxOf("${still.png}"), await boxOf("${png}")];
        })()`,
      );
      const moved = (["left", "top", "right", "bottom"] as const).map((side) => is![side] - was![side]);
      if (process.env.VERBOSE)
        console.log(name, "moves left, top, right, bottom:", moved.join(" "), JSON.stringify(is));
      if (moved.some((px) => Math.abs(px) > MOVE)) failures.push(`${name} moves by ${moved.join(", ")} px`);
    }
  };

  /** Follows a link to a heading, on a slow line with nothing cached, and looks once the page has settled. */
  const follow = async (tab: Tab, link: string, width: number) => {
    await setLine(tab, { latency: 40, speed: 1_000_000 });
    await open(tab, origin + link, width);
    await sleep(4000);
    const { top, isEnd } = await tab.evaluate(`({
      top: document.getElementById(${JSON.stringify(link.split("#")[1])}).getBoundingClientRect().top,
      isEnd: scrollY + innerHeight >= document.documentElement.scrollHeight - 2,
    })`);
    if (process.env.VERBOSE) console.log(`${link} at ${width} px: heading ${Math.round(top)} px down`);
    if (top < 0 || (top > 200 && !isEnd) || top > 900)
      failures.push(`${link} at ${width} px lands ${Math.round(top)} px away from its heading`);
    await setLine(tab);
  };

  const links = [
    ...HEADINGS.filter((link) => pages.some(({ page }) => link.startsWith(page))),
    ...pages.flatMap(({ page, lastHeading }) => (lastHeading ? [`${page}#${lastHeading}`] : [])),
  ];
  const jobs = [DESKTOP, PHONE].flatMap((width) => [
    ...stretches.map((stretch) => (tab: Tab) => compare(tab, stretch, width)),
    ...links.map((link) => (tab: Tab) => follow(tab, link, width)),
  ]);
  await share(jobs, async (openTab) => {
    const tab = await openTab();
    await tab.send("Page.enable");
    // Finished and still: traffic doesn't move.
    const features = [{ name: "prefers-reduced-motion", value: "reduce" }];
    await tab.send("Emulation.setEmulatedMedia", { features });
    return (job) => job(tab);
  });
  return compared;
});
