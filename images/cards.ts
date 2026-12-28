/**
 * Draws the home page's drawn cards into `public/home`: the animated ones each with a still for readers who turn motion off.
 * Run it after a change to mariner-js's renderers. Needs Chrome and ffmpeg.
 *
 *   node images/cards.ts
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { rendererNames } from "mariner-js";
import { createServer } from "vite";
import { SITE } from "../checks/lib.ts";
import type { Request } from "./build.ts";
import { sleep, withChrome } from "./chrome.ts";
import type { Picture } from "./render.ts";

const OUT = join(SITE, "public", "home");
const frame = { width: 640, height: 400 };

const renderers = rendererNames().map((renderer) => ({
  source: `%%{ renderer: ${renderer} }%%\nvm v ""`,
  frame,
  zoom: 3,
}));

const STEPS = [
  'cloud net "Internet" [at: 0,0]',
  'firewall fw "Firewall" [at: 20,0]\nnet --> fw',
  'load-balancer lb "Load balancer" [at: 40,0]\nfw --> lb',
  'server web1 "Web 1" [at: 60,-20]\nlb --> web1',
  'server web2 "Web 2" [at: 60,20]\nlb --> web2',
  'database db "Orders" [at: 80,0]\nweb1 --> db\nweb2 --> db',
];
const build = STEPS.map((_, i) => ({
  source: STEPS.slice(0, i + 1).join("\n"),
  framedBy: STEPS.join("\n"),
  // A little further back than fits, to leave the top left corner to the AI mark.
  zoom: 0.72,
  frame,
}));

/** A building of two floors. It is photographed on screen, so that the level switcher shows. */
const BUILDING = `level "Floor 1" {
  zone office "Office" {
    router gw "Router" [at: 0,0]
    client pc "Desktop" [at: 22,0]
    printer print "Printer" [at: 0,20]
    laptop lap "Laptop" [at: 22,20]
  }
  layer "Network" {
    gw --> pc
    gw --> print
    pc --> lap
  }
  layer "Power" {
    print --> lap
    pc --> lap
  }
}
level "Floor 2" {
  zone room "Server room" {
    firewall fw "Firewall" [at: 0,0]
    server web "Web" [at: 22,0]
    nas files "Files" [at: 0,20]
    database db "Orders" [at: 22,20]
  }
  layer "Network" {
    fw --> web
    web --> db
    fw --> files
  }
}`;
/** The level and layer of each frame. */
const SHOWN = [
  [0, 0],
  [0, 1],
  [1, 0],
] as const;

/** A full turn, then up to the top view and back. */
const SCENE = `zone lan "Office" {
  router gw "Router" [at: 0,0]
  server web "Web" [at: 18,0]
  database db "Orders" [at: 18,18]
  laptop pc "Laptop" [at: 0,18]
}
gw --> web
web --> db
gw --> pc`;
const ISO = (Math.atan(Math.SQRT1_2) * 180) / Math.PI;
const TIP = [0, 0.25, 0.5, 0.75, 1];
const angles = [
  ...Array.from({ length: 24 }, (_, i) => ({ yaw: i * 15, pitch: ISO })),
  ...[...TIP, ...TIP.slice(1, -1).reverse()].map((t) => ({ yaw: -45 * t, pitch: ISO + (90 - ISO) * t })),
];
const views = angles.map((camera) => ({ source: SCENE, frame, camera, zoom: 1.15 }));

const nesting = {
  source: `ubuntu host "Ubuntu" {
  docker-engine engine "Docker" {
    nginx web "nginx"
    nodejs api "API" [right-of: web, gap: 8]
  }
  postgresql pg "PostgreSQL" [below: engine, gap: 8] {
    database shop "Shop"
  }
}`,
  frame,
};

const server = await createServer({ root: join(SITE, "images"), logLevel: "error", server: { port: 5198 } });
await server.listen();
const folder = mkdtempSync(join(tmpdir(), "cards-"));
try {
  await withChrome(async (openTab) => {
    const { send, evaluate } = await openTab();
    await send("Emulation.setDeviceMetricsOverride", { width: 1400, height: 900, deviceScaleFactor: 1, mobile: false });
    await send("Page.navigate", { url: server.resolvedUrls!.local[0]! });
    for (let i = 0; i < 200 && (await evaluate("typeof window.draw")) !== "function"; i++) await sleep(100);

    /** Draws each step and joins them into a looping animated PNG, each shown for its number of seconds. */
    const animate = async (name: string, requests: Request[], seconds: (i: number) => number, still: number) => {
      const lines: string[] = [];
      for (const [i, request] of requests.entries()) {
        const result: Picture = await evaluate(`window.draw(${JSON.stringify(request)})`);
        if ("error" in result) throw new Error(`${name} ${i}: ${result.error}`);
        const file = join(folder, `${name}-${i}.png`);
        writeFileSync(file, Buffer.from(result.png.replace(/^data:image\/png;base64,/, ""), "base64"));
        lines.push(`file '${file}'`, `duration ${seconds(i)}`);
      }
      encode(name, lines, still);
    };

    /** Joins the frames listed into a looping animated PNG, and keeps one of them as the still. */
    const encode = (name: string, lines: string[], still: number) => {
      // ffmpeg drops the last duration unless the last frame is listed again.
      lines.push(lines.at(-2)!);
      const list = join(folder, `${name}.txt`);
      writeFileSync(list, lines.join("\n"));
      execFileSync("ffmpeg", [
        ...["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", list],
        ...["-vf", "scale=640:400", "-fps_mode", "vfr", "-f", "apng", "-plays", "0"],
        join(OUT, `${name}-moving.png`),
      ]);
      copyFileSync(join(folder, `${name}-${still}.png`), join(OUT, `${name}.png`));
    };

    await animate("renderers", renderers, () => 0.5, rendererNames().indexOf("standard"));
    await animate("agents", build, (i) => (i === build.length - 1 ? 2.5 : 0.6), build.length - 1);
    await animate("views", views, (i) => (i === 28 ? 1.5 : 0.12), 0);
    await animate("nesting", [nesting], () => 1, 0);
    rmSync(join(OUT, "nesting-moving.png"));

    await send("Emulation.setDeviceMetricsOverride", { width: 560, height: 350, deviceScaleFactor: 2, mobile: false });
    await evaluate(`window.stage(${JSON.stringify(BUILDING)})`);
    const lines: string[] = [];
    for (const [i, [level, layer]] of SHOWN.entries()) {
      await evaluate(`window.show(${level}, ${layer})`);
      // The fade between them, and the traffic getting going.
      await sleep(2000);
      const { data } = await send("Page.captureScreenshot", { format: "png" });
      const file = join(folder, `levels-${i}.png`);
      writeFileSync(file, Buffer.from(data, "base64"));
      lines.push(`file '${file}'`, "duration 1.4");
    }
    encode("levels", lines, 0);
  });
} finally {
  await server.close();
  rmSync(folder, { recursive: true, force: true });
}
