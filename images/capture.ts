/**
 * Takes the guides' screenshots and short videos of the playground, into `public/guides`.
 *
 *   pnpm capture [name ...]     all of them, or those named
 *
 * Needs Chrome, ffmpeg and a playground run with `pnpm dev` in mariner.js (PLAYGROUND, default
 * http://localhost:5173). The live data ones also need its update server on and a poller sending
 * values for `web`, `db` and `wan1`. Each runs in a clean browser, so nothing saved in yours shows.
 *
 * `ai-draws` changes the diagram over MCP (MCP_URL, MCP_TOKEN). MCP drives whichever tab was used
 * last, so run it against a playground with nobody else on it, or your own diagram may be changed.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { deflateRawSync } from "node:zlib";
import { sleep, type Tab, withChrome } from "./chrome.ts";
import { SITE } from "../checks/lib.ts";

const PLAYGROUND = process.env.PLAYGROUND ?? "http://localhost:5173";
const UPDATE_SERVER = process.env.UPDATE_SERVER ?? "http://127.0.0.1:8787";
const OUT = join(SITE, "public", "guides");

const SHOP = `server web "**Web** server"
database db "Orders" [right-of: web, gap: 12]
web --> db [id: wan1]`;

const OFFICE = `zone lan "Office" {
  router gw "Router"
  switch sw "Switch"
  server web "Web"
  database db "Orders"
}
cloud net "Internet"
net --> gw
gw --> sw
sw --> web
web --> db`;

const DESKTOP = { width: 1200, height: 750, mobile: false };
const PHONE = { width: 390, height: 740, mobile: true };

type Point = { x: number; y: number };

/** A tab on the playground, with the steps the captures are made of. */
const playground = async (tab: Tab, source: string | undefined, size: typeof DESKTOP) => {
  const { send, evaluate } = tab;
  await send("Emulation.setDeviceMetricsOverride", { ...size, deviceScaleFactor: 1 });
  if (size.mobile) await send("Emulation.setTouchEmulationEnabled", { enabled: true });
  // A share link loads the diagram and skips the welcome modal.
  const hash = source ? `#text=${deflateRawSync(source).toString("base64url")}&name=Example&renderer=` : "";
  await send("Page.navigate", { url: `${PLAYGROUND}/${hash}` });
  for (let i = 0; i < 100 && (await evaluate("document.readyState")) !== "complete"; i++) await sleep(100);
  await sleep(4000);

  const centre = async (selector: string): Promise<Point> => {
    const at = await evaluate(`(() => {
      const element = document.querySelector(${JSON.stringify(selector)});
      if (!element) return null;
      element.scrollIntoView({ block: "nearest" });
      const { x, y, width, height } = element.getBoundingClientRect();
      return { x: x + width / 2, y: y + height / 2 };
    })()`);
    if (!at) throw new Error(`Nothing matches ${selector}`);
    return at;
  };

  let pointer: Point = { x: size.width / 2, y: size.height / 2 };
  /** Headless Chrome draws no pointer, so the page gets one. */
  const showPointer = ({ x, y }: Point) =>
    evaluate(`(() => {
      let dot = document.getElementById("capture-pointer");
      if (!dot) {
        dot = document.createElement("div");
        dot.id = "capture-pointer";
        dot.style.cssText = "position:fixed;z-index:2147483647;width:18px;height:18px;margin:-9px;border-radius:50%;" +
          "background:rgba(232,72,72,.55);border:2px solid #fff;box-shadow:0 0 4px #0006;pointer-events:none";
        (document.querySelector("dialog[open]") ?? document.body).append(dot);
      }
      dot.style.left = "${x}px";
      dot.style.top = "${y}px";
    })()`);

  const mouse = (type: string, at: Point, extra: object = {}) =>
    send("Input.dispatchMouseEvent", { type, x: at.x, y: at.y, ...extra });

  /** Moves the pointer there over `ms`, with the button held if `held`. */
  const move = async (to: Point, ms = 500, held?: "left" | "right", modifiers = 0) => {
    const from = pointer;
    const steps = Math.max(1, Math.round(ms / 30));
    for (let i = 1; i <= steps; i++) {
      const at = { x: from.x + ((to.x - from.x) * i) / steps, y: from.y + ((to.y - from.y) * i) / steps };
      await showPointer(at);
      await mouse("mouseMoved", at, held ? { button: held, buttons: held === "left" ? 1 : 2, modifiers } : {});
      await sleep(30);
    }
    pointer = to;
  };
  const click = async (selector: string) => {
    await move(await centre(selector));
    await mouse("mousePressed", pointer, { button: "left", clickCount: 1 });
    await mouse("mouseReleased", pointer, { button: "left", clickCount: 1 });
    await sleep(600);
  };
  const drag = async (
    from: Point,
    to: Point,
    { button = "left" as "left" | "right", modifiers = 0, ms = 900 } = {},
  ) => {
    await move(from, 400);
    await mouse("mousePressed", from, { button, clickCount: 1, modifiers });
    await move(to, ms, button, modifiers);
    await mouse("mouseReleased", to, { button, clickCount: 1, modifiers });
    await sleep(500);
  };
  const wheel = async (at: Point, deltaY: number, times: number) => {
    await move(at, 300);
    for (let i = 0; i < times; i++) {
      await mouse("mouseWheel", at, { deltaX: 0, deltaY });
      await sleep(80);
    }
  };

  const shot = async () => Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64");

  return { ...tab, centre, move, click, drag, wheel, shot };
};

type Playground = Awaited<ReturnType<typeof playground>>;

/** A still is taken after `steps`; a video is what the screen does during them. */
interface Capture {
  source?: string;
  size?: typeof DESKTOP;
  video?: boolean;
  /** Wheel ticks to zoom in by before the capture starts. */
  zoom?: number;
  steps?: (page: Playground) => Promise<unknown>;
}

/** Where to press on the diagram, as fractions of its box. */
const on = async ({ evaluate }: Playground, fx: number, fy: number): Promise<Point> =>
  evaluate(`(() => {
    const { x, y, width, height } = document.getElementById("view").getBoundingClientRect();
    return { x: x + width * ${fx}, y: y + height * ${fy} };
  })()`);

/** Where the diagrams of \`PAIR\` are drawn after \`zoom: 4\`. */
const WEB = { x: 700, y: 250 };
const DB = { x: 900, y: 370 };
const PAIR = `server web "Web"
database db "Orders" [right-of: web, gap: 12]`;

const select = async (page: Playground, at: Point) => {
  await page.drag(at, at, { ms: 30 });
  await sleep(1000);
};

/** The switch beside a metric in the list of the selected node. */
const tick = async (page: Playground, metric: string) => {
  const at = await page.evaluate(`(() => {
    const boxes = [...document.querySelectorAll('#view input[type="checkbox"]')];
    const box = boxes.find((box) => {
      let row = box.parentElement;
      while (row && !row.textContent.trim()) row = row.parentElement;
      return row?.textContent.trim().startsWith(${JSON.stringify(metric)});
    });
    if (!box) return null;
    const { x, y, width, height } = box.getBoundingClientRect();
    return { x: x + width / 2, y: y + height / 2 };
  })()`);
  if (!at) throw new Error(`No metric "${metric}" is listed`);
  await page.drag(at, at, { ms: 30 });
};

/** A batch sent to the update server, as a script of your own would send one. */
const post = async (batch: object) => {
  const reply = await fetch(`${UPDATE_SERVER}/update`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-mariner-token": process.env.TOKEN ?? "dev-token" },
    body: JSON.stringify(batch),
  });
  if (!reply.ok) throw new Error(`The update server answered ${reply.status}`);
};

/** A tool of the playground's MCP server, called as an AI would call it. Gives the reply's text. */
const tool = async (name: string, args: object = {}): Promise<string> => {
  const reply = await fetch(process.env.MCP_URL ?? "http://127.0.0.1:5180/mcp", {
    method: "POST",
    headers: {
      authorization: `Bearer ${process.env.MCP_TOKEN}`,
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }),
  });
  if (!reply.ok) throw new Error(`MCP answered ${reply.status}`);
  const { result, error } = JSON.parse((await reply.text()).replace(/^[\s\S]*?data: /, ""));
  const text = result?.content.map((part: { text?: string }) => part.text ?? "").join("\n");
  if (error || result.isError) throw new Error(`${name}: ${error?.message ?? text}`);
  return text;
};

/** Writes the tab's whole text, from the revision that is there now. */
const write = async (source: string) => {
  const revision = /Revision: (\w+)/.exec(await tool("read_tab"))?.[1];
  await tool("replace_tab", { source, revision });
};

const CAPTURES: Record<string, Capture> = {
  welcome: { size: { width: 1200, height: 980, mobile: false }, steps: () => sleep(10000) },
  overview: { source: OFFICE, zoom: 3 },
  "small-screen": {
    source: OFFICE,
    size: PHONE,
    video: true,
    steps: async (page) => {
      await sleep(1000);
      await page.click('#workspace-switch [data-pane="edit"]');
      await sleep(1200);
      await page.click("#tab-library");
      await sleep(1200);
      await page.click('#workspace-switch [data-pane="diagram"]');
      await sleep(1500);
    },
  },
  "moving-around": {
    source: OFFICE,
    zoom: 2,
    video: true,
    steps: async (page) => {
      // Pan, zoom in and out, then orbit with the right button.
      await page.drag(await on(page, 0.2, 0.8), await on(page, 0.4, 0.65));
      await page.wheel(await on(page, 0.55, 0.5), -100, 3);
      await page.wheel(await on(page, 0.55, 0.5), 100, 3);
      await page.drag(await on(page, 0.3, 0.7), await on(page, 0.45, 0.62), { button: "right", ms: 1500 });
      await page.click("#recentre-view");
      await sleep(1200);
    },
  },
  "top-and-flip": {
    source: OFFICE,
    zoom: 3,
    video: true,
    steps: async (page) => {
      await sleep(800);
      for (const button of ["#view-top", "#view-flip", "#view-flip", "#view-iso", "#view-rotate", "#view-rotate"]) {
        await page.click(button);
        await sleep(1100);
      }
    },
  },
  library: { source: SHOP, zoom: 4, steps: (page) => page.click("#tab-library") },
  "drop-onto-nestable": {
    source: `mysql sql "MySQL"`,
    zoom: 4,
    video: true,
    steps: async (page) => {
      await page.click("#tab-library");
      await page.evaluate(`(() => {
        const search = document.getElementById("library-search");
        search.value = "database";
        search.dispatchEvent(new Event("input", { bubbles: true }));
      })()`);
      await sleep(800);
      await page.drag(await page.centre('#library .tile[title*="database"]'), await on(page, 0.5, 0.5), { ms: 1500 });
      await sleep(2500);
    },
  },
  "draw-connection": {
    source: PAIR,
    zoom: 4,
    video: true,
    steps: async (page) => {
      await sleep(600);
      // A line is drawn from one of the dots that show on the node under the pointer.
      await page.move(WEB, 600);
      await sleep(600);
      await page.drag({ x: 738, y: 330 }, { x: 840, y: 455 }, { ms: 1500 });
      await sleep(2000);
    },
  },
  properties: {
    source: PAIR,
    zoom: 4,
    steps: async (page) => {
      await sleep(5000);
      await select(page, WEB);
    },
  },
  "live-values": {
    source: PAIR,
    zoom: 4,
    video: true,
    steps: async (page) => {
      await sleep(3000);
      await select(page, WEB);
      await sleep(800);
      await tick(page, "cpu");
      await sleep(800);
      await tick(page, "ram");
      await sleep(5000);
    },
  },
  // \`api\` is not polled, so that what is posted here stays.
  "up-and-down": {
    source: `server web "Web"\nserver api "API" [right-of: web, gap: 12]\nweb --> api`,
    zoom: 4,
    video: true,
    steps: async () => {
      await post({ api: { up: true } });
      await sleep(2000);
      await post({ api: { up: false } });
      await sleep(3000);
      await post({ api: { up: true } });
      await sleep(2000);
    },
  },
  "ai-draws": {
    source: `server web "Web"`,
    zoom: 2,
    video: true,
    steps: async (page) => {
      await page.move({ x: 1150, y: 700 }, 30);
      const lines = [`server web "Web"`];
      await sleep(1500);
      for (const added of [`database db "Orders"\nweb --> db`, `cache redis "Cache"\nweb --> redis`]) {
        lines.push(added);
        await write(lines.join("\n"));
        await sleep(2500);
      }
      await tool("select", { id: "db" });
      await sleep(2000);
    },
  },
  "mcp-settings": {
    source: SHOP,
    zoom: 3,
    steps: async (page) => {
      await page.click("#tab-settings");
      await page.click("#mcp-section summary");
      await page.evaluate(`document.getElementById("mcp-section").scrollIntoView({ block: "start" })`);
    },
  },
  "sent-values": {
    source: `server api "API"`,
    zoom: 4,
    steps: async (page) => {
      await post({ api: { up: true, cpu: { value: 42, unit: "%" } } });
      await sleep(1000);
      await select(page, { x: 785, y: 375 });
      await tick(page, "cpu");
    },
  },
  "infra-live": {
    source: SHOP,
    zoom: 3,
    steps: async (page) => {
      await sleep(6000);
      await page.click("#tab-infra");
      const splitter = await page.centre("#splitter");
      await page.drag(splitter, { x: 960, y: splitter.y });
    },
  },
  export: { source: OFFICE, steps: async (page) => (await page.click("#open-export"), sleep(2500)) },
  settings: { source: SHOP, steps: (page) => page.click("#tab-settings") },
  "update-server": {
    source: SHOP,
    zoom: 4,
    steps: async (page) => {
      await page.click("#tab-settings");
      await page.click("#live-data summary");
      await page.evaluate(`document.getElementById("live-data").scrollIntoView({ block: "start" })`);
    },
  },
};

const record = async (page: Playground, steps: () => Promise<unknown>, file: string) => {
  const folder = mkdtempSync(join(tmpdir(), "mariner-capture-"));
  try {
    const frames: { name: string; at: number }[] = [];
    let done = false;
    const filming = (async () => {
      while (!done) {
        const name = join(folder, `${frames.length}.png`);
        const at = performance.now();
        writeFileSync(name, await page.shot());
        frames.push({ name, at });
        await sleep(40);
      }
    })();
    await steps();
    done = true;
    await filming;
    // Each frame lasts until the next was taken, so the video plays at the speed it happened.
    const list = frames.map(
      ({ name, at }, i) => `file '${name}'\nduration ${((frames[i + 1]?.at ?? at + 500) - at) / 1000}`,
    );
    writeFileSync(join(folder, "list.txt"), list.join("\n"));
    const ffmpeg = (args: string[]) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args]);
    ffmpeg([
      "-f",
      "concat",
      "-safe",
      "0",
      "-i",
      join(folder, "list.txt"),
      "-vf",
      "fps=20,format=yuv420p",
      "-c:v",
      "libx264",
      "-crf",
      "26",
      "-movflags",
      "+faststart",
      file,
    ]);
    // The still shown before the video loads, and to readers who turn motion off.
    ffmpeg(["-i", frames[0]!.name, file.replace(/mp4$/, "jpg")]);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
};

const wanted = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
let failed = 0;
for (const [name, { source, size = DESKTOP, video, zoom = 0, steps }] of Object.entries(CAPTURES)) {
  if (wanted.length && !wanted.includes(name)) continue;
  // A Chrome each, so that nothing one capture saved shows in the next.
  await withChrome(async (openTab) => {
    try {
      const page = await playground(await openTab(), source, size);
      if (zoom) {
        await page.wheel(await on(page, 0.5, 0.5), -100, zoom);
        await sleep(1500);
      }
      if (video) await record(page, async () => steps?.(page), join(OUT, `${name}.mp4`));
      else {
        await steps?.(page);
        await page.move({ x: 1190, y: 740 }, 30);
        await sleep(1000);
        await page.evaluate(`document.getElementById("capture-pointer")?.remove()`);
        // Twice the pixels, so that a still stays sharp.
        await page.send("Emulation.setDeviceMetricsOverride", { ...size, deviceScaleFactor: 2 });
        await sleep(1500);
        writeFileSync(join(OUT, `${name}.png`), await page.shot());
      }
      console.log(`saved ${name}`);
    } catch (error) {
      failed++;
      console.error(`${name}: ${(error as Error).message}`);
    }
  });
}
process.exit(failed ? 1 : 0);
