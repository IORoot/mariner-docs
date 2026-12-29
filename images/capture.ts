/**
 * Takes the guides' screenshots and short videos of the playground, into `public/guides`.
 *
 *   pnpm capture [name ...]     all of them, or those named
 *
 * Needs Chrome, ffmpeg and a playground run with `pnpm dev` in mariner.js (PLAYGROUND, default
 * http://localhost:5173). The live data ones also need its update server on and a poller sending
 * values for `web`, `db` and `wan1`. Each runs in a clean browser, so nothing saved in yours shows.
 *
 * Those named `feature-` are the films on the Key features page. They send their own live values, with no
 * poller, and `feature-embed` films a page of these docs (DOCS, default http://localhost:5177).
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
import { MARINER, read, SITE } from "../checks/lib.ts";

const PLAYGROUND = process.env.PLAYGROUND ?? "http://localhost:5173";
const UPDATE_SERVER = process.env.UPDATE_SERVER ?? "http://127.0.0.1:8787";
const DOCS = process.env.DOCS ?? "http://localhost:5177";
const OUT = join(SITE, "public", "guides");
/** A template of the playground's, read from the mariner.js checkout. */
const template = (name: string) => read(join(MARINER, "packages/playground/src/templates", `${name}.mariner`));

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

const UNTIDY = `client user "Browser" [at: 4,30]
load-balancer lb "Load balancer" [at: 38,2]
server web1 "Web 1" [at: 10,8]
server web2 "Web 2" [at: 34,34]
cache redis "Cache" [at: 0,16]
database db "Orders" [at: 24,20]
user --> lb
lb --> web1
lb --> web2
web1 --> redis
web2 --> db`;

const MERMAID = `flowchart LR
  start([Order placed]) --> stock{In stock?}
  stock -- yes --> invoice@{ shape: doc, label: "Send invoice" }
  stock -- no --> reorder[Order more]`;

const TEMPLATED = `server web "Web"
server api "API" [right-of: web, gap: 14, live-template: "<table><tr><td>cpu</td><td>{{cpu}}</td></tr><tr><td>ram</td><td>{{ram}}</td></tr></table>"]`;

const HOMELAB = `cloud internet "Internet"
zone home "Homelab" [below: internet, gap: 8] {
  firewall fw "Firewall"
  server web "Web server" [below: fw, gap: 14]
  database db "Postgres" [right-of: web, gap: 14]
  nas backup "Backups" [right-of: fw, gap: 14]
}
internet --> fw
fw --> web : HTTPS
web --> db
db -.-> backup : nightly`;

/** Bars for the metrics named, which then show without being ticked. */
const bars = (...metrics: string[]) =>
  `<table>${metrics
    .map(
      (m) =>
        `{{#${m}}}<tr><td>${m}</td><td><div style='width:60px;height:6px;background:#ddd'><div style='width:{{${m}.value}}%;height:6px;background:{{${m}.colour}}'></div></div></td><td style='text-align:right'>{{${m}}}</td></tr>{{/${m}}}`,
    )
    .join("")}</table>`;

const SHOP_STEPS = [
  `load-balancer lb "Load balancer"`,
  `server web1 "Web 1" [below: lb, gap: 12]\nserver web2 "Web 2" [right-of: web1, gap: 14]\nlb --> web1\nlb --> web2`,
  `database db "Orders" [below: web1, gap: 12]\nweb1 --> db\nweb2 --> db`,
  `cache redis "Cache" [right-of: db, gap: 14]\nweb2 --> redis`,
];

/** The diagram seen whole, at this zoom. */
const seen = (zoom: number, source: string) => `%%{ camera: 0,0,${zoom},0 }%%\n${source}`;

const TRAFFIC_KINDS = ["pulses", "comet", "gradient", "dashes", "packets", "chevrons", "dots", "pixels"];

const FLOWCHART = `flat-stadium start "Order placed" [size: 14x7]
flat-diamond stock "In stock?" [right-of: start, gap: 8, size: 14x14]
flat-document invoice "Send invoice" [right-of: stock, gap: 10, size: 14x9]
flat-rectangle reorder "Order more" [below: stock, gap: 8, size: 14x7]
start --> stock
stock --> invoice : yes
stock --> reorder : no`;

const TABLES = `sql-table customers "customers" {
  sql-column c-id "**id** PK"
}
sql-table orders "orders" [right-of: customers, gap: 16] {
  sql-column o-id "**id** PK"
  sql-column o-customer "**customer_id** FK" [below: o-id, gap: 3]
}
sql-table lines "order_lines" [below: orders, gap: 14] {
  sql-column l-order "**order_id** FK"
}
customers ||--o{ orders : places [arrowSize: 2, traffic: none]
orders ||--|{ lines : has [arrowSize: 2, traffic: none]`;

const CODE = `ts-module shop "shop.ts" {
  ts-class cart "Cart" {
    ts-method add "add()"
    ts-method total "total()" [right-of: add, gap: 6]
  }
  ts-interface priced "Priced" [right-of: cart, gap: 14]
  ts-enum status "Status" [below: priced, gap: 10]
}
cart -.-> priced : implements [end-head: triangle]
total --> status : reads`;

const DESKTOP = { width: 1200, height: 750, mobile: false };
const FILM = { width: 960, height: 600, mobile: false };
const PHONE = { width: 390, height: 740, mobile: true };

type Point = { x: number; y: number };

/** A tab on the playground, with the steps the captures are made of. */
const playground = async (tab: Tab, source: string | undefined, size: typeof DESKTOP, address?: string) => {
  const { send, evaluate } = tab;
  await send("Emulation.setDeviceMetricsOverride", { ...size, deviceScaleFactor: 1 });
  if (size.mobile) await send("Emulation.setTouchEmulationEnabled", { enabled: true });
  // A share link loads the diagram and skips the welcome modal.
  const hash = source ? `#text=${deflateRawSync(source).toString("base64url")}&name=Example&renderer=` : "";
  await send("Page.navigate", { url: address ?? `${PLAYGROUND}/${hash}` });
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

  const press = async (at: Point, clickCount = 1) => {
    await move(at);
    for (let i = 1; i <= clickCount; i++) {
      await mouse("mousePressed", at, { button: "left", clickCount: i });
      await mouse("mouseReleased", at, { button: "left", clickCount: i });
    }
    await sleep(600);
  };
  /** Types into whatever has the focus, a letter at a time. */
  const type = async (text: string, ms = 30) => {
    for (const letter of text) {
      if (letter === "\n") {
        const enter = { key: "Enter", code: "Enter", windowsVirtualKeyCode: 13 };
        await send("Input.dispatchKeyEvent", { type: "keyDown", text: "\r", ...enter });
        await send("Input.dispatchKeyEvent", { type: "keyUp", ...enter });
      } else await send("Input.insertText", { text: letter });
      await sleep(ms);
    }
  };
  /** The middle of a label on the diagram, moved by `dy` px: its object is above it. */
  const label = async (text: string, dy = 0): Promise<Point> => {
    const at = await evaluate(`(() => {
      const found = [...document.querySelectorAll('#view *')]
        .filter((element) => element.textContent.trim() === ${JSON.stringify(text)} && element.getClientRects().length)
        .at(-1);
      if (!found) return null;
      const { x, y, width, height } = found.getBoundingClientRect();
      return { x: x + width / 2, y: y + height / 2 };
    })()`);
    if (!at) throw new Error(`No label says "${text}"`);
    return { x: at.x, y: at.y + dy };
  };
  /** Words along the bottom of the film, for what the picture alone doesn't name. */
  const caption = (text: string) =>
    evaluate(`(() => {
      let words = document.getElementById("capture-caption");
      if (!words) {
        words = document.createElement("div");
        words.id = "capture-caption";
        words.style.cssText = "position:fixed;z-index:2147483646;left:24px;bottom:24px;padding:8px 16px;border-radius:8px;" +
          "background:#16303c;color:#f6f7f2;font:600 22px system-ui;pointer-events:none";
        document.body.append(words);
      }
      words.textContent = ${JSON.stringify(text)};
    })()`);
  /** Presses a control that the folded sidebar hides. */
  const use = (selector: string) => evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);

  const shot = async () => Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64");

  return { ...tab, centre, move, click, drag, wheel, press, type, label, caption, use, shot };
};

type Playground = Awaited<ReturnType<typeof playground>>;

/** A still is taken after `steps`; a video is what the screen does during them. */
interface Capture {
  source?: string;
  size?: typeof DESKTOP;
  video?: boolean;
  /** Films this address and not the playground. */
  address?: string;
  /** Folds the sidebar away before the capture starts, so that only the diagram shows. */
  folded?: boolean;
  /** Done before the capture starts. */
  ready?: (page: Playground) => Promise<unknown>;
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

/** Pans the diagram by so many px, from the empty ground above it. */
const pan = async (page: Playground, dx: number, dy: number) => {
  const from = await on(page, dx < 0 ? 0.6 : 0.1, 0.08);
  await page.drag(from, { x: from.x + dx, y: from.y + dy }, { ms: 300 });
};

/** Makes the sidebar this wide, so that lines of code fit. */
const widen = async (page: Playground, width: number) => {
  const splitter = await page.centre("#splitter");
  await page.drag(splitter, { x: width, y: splitter.y }, { ms: 300 });
};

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
  "auto-arrange": {
    source: UNTIDY,
    video: true,
    steps: async (page) => {
      await page.click("#tab-infra");
      await sleep(500);
      await page.click("#arrange summary");
      for (const method of ["horizontal", "vertical", "tree", "grid"]) {
        await page.click(`#arrange-methods [data-method="${method}"]`);
        await sleep(1800);
      }
    },
  },
  "import-mermaid": {
    source: SHOP,
    steps: async (page) => {
      await page.click("#tab-settings");
      await page.click("#import-diagrams");
      await page.evaluate(`document.getElementById("import-mermaid").value = ${JSON.stringify(MERMAID)}`);
    },
  },
  "live-template": {
    source: TEMPLATED,
    zoom: 4,
    steps: async (page) => {
      const values = { up: true, cpu: { value: 42, unit: "%" }, ram: { value: 78, unit: "%" } };
      await post({ web: values, api: values });
      await sleep(1000);
      await select(page, WEB);
      await tick(page, "cpu");
      await tick(page, "ram");
      await page.drag(await on(page, 0.1, 0.1), await on(page, 0.1, 0.1), { ms: 30 });
    },
  },
  "feature-text": {
    source: `cloud net "Internet"`,
    size: FILM,
    video: true,
    ready: async (page) => {
      await widen(page, 450);
      await pan(page, -170, -110);
    },
    steps: async (page) => {
      await page.evaluate(`document.querySelector(".cm-content").focus()`);
      await page.send("Input.dispatchKeyEvent", {
        type: "keyDown",
        key: "End",
        code: "End",
        windowsVirtualKeyCode: 35,
      });
      await sleep(800);
      for (const line of [
        `firewall fw "Firewall" [right-of: net]`,
        `net --> fw`,
        `server web "Web" [right-of: fw]`,
        `fw --> web`,
        `database db "Orders" [right-of: web]`,
        `web --> db`,
      ]) {
        await page.type(`\n${line}`);
        await sleep(700);
      }
      await sleep(2500);
    },
  },
  "feature-live": {
    source: `%%{ live-template: "${bars("cpu", "ram")}" }%%\n${HOMELAB}`,
    size: FILM,
    folded: true,
    zoom: 2,
    video: true,
    steps: async () => {
      const loads = [
        [22, 41, 35, 52],
        [48, 46, 58, 55],
        [73, 52, 81, 61],
        [94, 58, 92, 66],
        [76, 55, 71, 63],
        [31, 47, 38, 54],
      ];
      for (const [web, webRam, db, dbRam] of loads) {
        const of = (cpu: number, ram: number) => ({
          up: true,
          cpu: { value: cpu, unit: "%" },
          ram: { value: ram, unit: "%" },
        });
        await post({ web: of(web!, webRam!), db: of(db!, dbRam!), fw: of(18, 33), backup: of(12, 44) });
        await sleep(1300);
      }
    },
  },
  "feature-down": {
    source: HOMELAB,
    size: FILM,
    folded: true,
    zoom: 2,
    video: true,
    steps: async () => {
      const all = (db: boolean) => ({ web: { up: true }, fw: { up: true }, backup: { up: true }, db: { up: db } });
      await post(all(true));
      await sleep(1800);
      await post(all(false));
      await sleep(3000);
      await post(all(true));
      await sleep(1800);
    },
  },
  "feature-ai": {
    source: `%%{ camera: 0,0,1,0 }%%\n${SHOP_STEPS[0]}`,
    size: FILM,
    video: true,
    steps: async () => {
      await sleep(1000);
      for (let i = 2; i <= SHOP_STEPS.length; i++) {
        await write(`%%{ camera: 0,0,1,0 }%%\n${SHOP_STEPS.slice(0, i).join("\n")}`);
        await sleep(1700);
      }
      await sleep(1000);
    },
  },
  "feature-looks": {
    source: HOMELAB,
    size: FILM,
    folded: true,
    zoom: 2,
    video: true,
    steps: async (page) => {
      for (const look of [
        "standard",
        "iso-pixel",
        "clean",
        "scifi",
        "colour-pencil",
        "duotone",
        "storybook",
        "tech",
        "iso-lowpoly",
        "minimal",
        "anime",
        "biodome",
      ]) {
        await page.evaluate(`(() => {
          const list = document.getElementById("renderer");
          list.value = "${look}";
          list.dispatchEvent(new Event("change", { bubbles: true }));
        })()`);
        await page.caption(look);
        await sleep(1100);
      }
    },
  },
  "feature-edit": {
    source: `server web "Web" [at: 0,0]\ndatabase db "Orders" [at: 18,0]\nweb --> db`,
    size: FILM,
    video: true,
    ready: (page) => widen(page, 400),
    steps: async (page) => {
      await sleep(800);
      const from = await page.label("Orders", -45);
      await page.drag(from, { x: from.x - 130, y: from.y + 90 }, { ms: 1400 });
      await sleep(1500);
      const again = await page.label("Web", -45);
      await page.drag(again, { x: again.x + 150, y: again.y - 60 }, { ms: 1400 });
      await sleep(1800);
    },
  },
  "feature-3d": {
    source: HOMELAB,
    size: FILM,
    folded: true,
    zoom: 2,
    video: true,
    steps: async (page) => {
      await sleep(500);
      await page.drag({ x: 470, y: 300 }, { x: 800, y: 270 }, { button: "right", ms: 2200 });
      await page.wheel({ x: 480, y: 300 }, -100, 4);
      await page.wheel({ x: 480, y: 300 }, 100, 4);
      await page.move({ x: 60, y: 560 }, 300);
      await page.use("#recentre-view");
      await sleep(1000);
      await page.use("#view-top");
      await sleep(1600);
      await page.use("#view-iso");
      await sleep(1600);
    },
  },
  "feature-levels": {
    source: template("office-building"),
    size: FILM,
    folded: true,
    video: true,
    ready: (page) => pan(page, -190, -10),
    steps: async (page) => {
      await sleep(800);
      for (const plate of [
        "Ground floor, Power layer",
        "Ground floor, Security layer",
        "First floor level",
        "First floor, Power layer",
        "Server room level",
        "Ground floor level",
      ]) {
        await page.click(`[data-mariner="levels"] g[aria-label="${plate}"]`);
        await sleep(1200);
      }
    },
  },
  "feature-library": {
    source: `server web "Web"`,
    size: FILM,
    video: true,
    ready: (page) => widen(page, 420),
    steps: async (page) => {
      await page.click("#tab-library");
      await page.click("#library-search");
      for (const words of ["aws", "azure", "raspberry"]) {
        await page.evaluate(`document.getElementById("library-search").select()`);
        await page.type(words, 90);
        await sleep(700);
        if (words !== "raspberry") await page.wheel({ x: 200, y: 480 }, 60, 8);
        await sleep(900);
      }
      await page.drag(await page.centre("#library .tile:not([hidden])"), { x: 760, y: 440 }, { ms: 1300 });
      await sleep(1800);
    },
  },
  "feature-traffic": {
    source: TRAFFIC_KINDS.map(
      (kind, i) =>
        `text ${kind}-t "${kind}" [at: 0,${i * 5}, size: 12x3, text-size: 16]\n14,${i * 5 + 1} --> 46,${i * 5 + 1} [traffic: ${kind}, color: #9fb3bd, thickness: 0.3, traffic-width: 1.2, traffic-color: #e03a2f]`,
    ).join("\n"),
    size: FILM,
    folded: true,
    zoom: 1,
    ready: (page) => pan(page, -40, 10),
    video: true,
    steps: () => sleep(5000),
  },
  "feature-nesting": {
    source: `zone cloud "Cloud" {
  subnet front "Front" {
    server web1 "Web 1"
    server web2 "Web 2" [right-of: web1, gap: 8]
  }
  subnet back "Back" [below: front, gap: 10] {
    database db "Orders"
    cache redis "Cache" [right-of: db, gap: 8]
  }
}
web1 --> db
web2 --> redis`,
    size: FILM,
    folded: true,
    zoom: 2,
    video: true,
    steps: async () => {
      await sleep(800);
      for (const [id, collapsed] of [
        ["back", true],
        ["front", true],
        ["front", false],
        ["back", false],
      ] as const) {
        await tool("collapse", { ids: [id], collapsed });
        await sleep(1300);
      }
    },
  },
  "feature-focus": {
    source: `client user "Browser" [at: 0,0]
load-balancer lb "Load balancer" [at: 16,0]
server web1 "Web 1" [at: 36,-13]
server web2 "Web 2" [at: 36,13]
cache redis "Cache" [at: 54,-13]
database db "Orders" [at: 54,13]
user --> lb
lb --> web1
lb --> web2
web1 --> redis
web2 --> db`,
    size: FILM,
    folded: true,
    video: true,
    ready: (page) => pan(page, -130, 20),
    steps: async (page) => {
      await sleep(600);
      for (const name of ["Web 1", "Orders", "Load balancer"]) {
        await page.press(await page.label(name, -40));
        await sleep(1500);
      }
      await page.press({ x: 60, y: 540 });
      await sleep(1000);
    },
  },
  "feature-kinds": {
    source: seen(1.5, FLOWCHART),
    size: FILM,
    folded: true,
    video: true,
    steps: async (page) => {
      for (const [name, source] of [
        ["Flowchart", seen(1.5, FLOWCHART)],
        ["Database", seen(1.3, TABLES)],
        ["Code", seen(1.3, CODE)],
        ["Software", seen(0.75, template("lamp-stack"))],
      ] as const) {
        if (name !== "Flowchart") await write(source);
        await page.caption(name);
        await sleep(2200);
      }
    },
  },
  "feature-mermaid": {
    source: `server web "Web"`,
    size: FILM,
    video: true,
    steps: async (page) => {
      await page.click("#tab-settings");
      await page.click("#import-diagrams");
      await page.click("#import-mermaid");
      for (const line of MERMAID.split(/(?<=\n)/)) {
        await page.send("Input.insertText", { text: line });
        await sleep(350);
      }
      await sleep(900);
      await page.click("#import-paste");
      await sleep(3000);
    },
  },
  "feature-linked": {
    source: seen(0.8, template("lamp-stack")),
    size: FILM,
    folded: true,
    video: true,
    steps: async (page) => {
      await sleep(1000);
      await page.press(await page.label("Shop\nclick to see the code"));
      await sleep(2500);
      await page.press(await page.label("Runs on\nLAMP stack"));
      await sleep(2500);
    },
  },
  "feature-embed": {
    address: `${DOCS}/`,
    size: FILM,
    video: true,
    steps: async (page) => {
      await page.wheel({ x: 480, y: 300 }, 120, 10);
      await sleep(2500);
      await page.drag({ x: 480, y: 330 }, { x: 700, y: 310 }, { button: "right", ms: 1800 });
      await sleep(1200);
    },
  },
  "feature-templates": {
    size: FILM,
    video: true,
    steps: async (page) => {
      await page.wheel({ x: 480, y: 450 }, 100, 10);
      await sleep(1200);
      await page.click("#welcome-templates > :nth-child(16)");
      await sleep(3000);
    },
  },
  "feature-export": {
    source: OFFICE,
    size: FILM,
    video: true,
    steps: async (page) => {
      await page.click("#tab-settings");
      await page.click("#open-export");
      await sleep(1500);
      for (const [name, value] of [
        ["format", "jpeg"],
        ["format", "svg"],
        ["format", "png"],
        ["scale", "4"],
      ]) {
        await page.click(`input[name="export-${name}"][value="${value}"]`);
        await sleep(900);
      }
    },
  },
  "feature-infra": {
    source: HOMELAB,
    video: true,
    steps: async (page) => {
      const of = (cpu: number, ram: number) => ({
        up: true,
        cpu: { value: cpu, unit: "%" },
        ram: { value: ram, unit: "%" },
      });
      await post({ web: of(94, 58), db: of(71, 66), fw: of(18, 33), backup: of(12, 44) });
      await page.click("#tab-infra");
      const splitter = await page.centre("#splitter");
      await page.drag(splitter, { x: 700, y: splitter.y });
      await sleep(1000);
      const header = (name: string) =>
        page.evaluate(`(() => {
          const cell = [...document.querySelectorAll("#infra-nodes th")].find((th) => th.textContent.trim().startsWith("${name}"));
          const { x, y, width, height } = cell.getBoundingClientRect();
          return { x: x + width / 2, y: y + height / 2 };
        })()`);
      await page.press(await header("cpu"));
      await sleep(900);
      await page.press(await header("cpu"));
      await sleep(1500);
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
for (const [name, { source, size = DESKTOP, video, address, folded, ready, zoom = 0, steps }] of Object.entries(
  CAPTURES,
)) {
  if (wanted.length && !wanted.includes(name)) continue;
  // A Chrome each, so that nothing one capture saved shows in the next.
  await withChrome(async (openTab) => {
    try {
      const page = await playground(await openTab(), source, size, address);
      if (folded) {
        await page.use("#sidebar-toggle");
        await page.evaluate(`document.getElementById("sidebar-toggle").style.visibility = "hidden"`);
        await sleep(800);
      }
      if (zoom) {
        await page.wheel(await on(page, 0.5, 0.5), -100, zoom);
        await sleep(1500);
      }
      await ready?.(page);
      // Off the diagram, where it shows no tooltip.
      if (folded) await page.move({ x: 24, y: size.height - 24 }, 30);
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
