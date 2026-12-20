/**
 * Makes the picture of each `mariner` block in the docs that has none yet, in
 * `public/diagrams`. Pictures are named by their Source, so an edited diagram gets a new
 * one and the old one is left for `git` to show as removed. Commit the pictures: CI
 * checks they exist and does not draw them, so it needs no browser.
 *
 *   pnpm docs:images        draws the missing pictures (needs Chrome; set CHROME to pick one)
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "vite";
import { isLargeFence, pictureName } from "../.vitepress/diagrams.ts";
import { markdownPages, parseMarkdown, read, SITE, walk, type MdNode } from "../checks/lib.ts";
import { galleryPictures } from "./gallery.ts";

const PUBLIC = join(SITE, "public", "diagrams");

/** One picture to draw: its Source, and whether it is the large size. */
interface Request {
  readonly source: string;
  readonly large: boolean;
}

/** The Source of every `mariner` and `mariner-picture` block in the docs, by picture name. */
export const sources = (): Map<string, Request> => {
  const found = new Map<string, Request>();
  // The Renderers page's pictures are not in a fence, so they come from their own module.
  for (const { name, source } of galleryPictures()) found.set(name, { source, large: true });
  for (const page of markdownPages()) {
    walk(parseMarkdown(read(join(SITE, page))), (node: MdNode) => {
      const kind = node.lang?.trim().split(/\s+/)[0];
      if (node.type === "code" && (kind === "mariner" || kind === "mariner-picture")) {
        const source = (node.value ?? "").trim();
        const large = isLargeFence(node.meta);
        found.set(pictureName(source, large), { source, large });
      }
    });
  }
  return found;
};

const findChrome = (): string => {
  if (process.env.CHROME) return process.env.CHROME;
  const cache = join(homedir(), "Library/Caches/ms-playwright");
  for (const build of existsSync(cache)
    ? readdirSync(cache).filter((d) => d.startsWith("chromium_headless_shell-"))
    : []) {
    const folder = readdirSync(join(cache, build)).find((d) => d.startsWith("chrome-"));
    if (folder) return join(cache, build, folder, "chrome-headless-shell");
  }
  for (const path of [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ]) {
    if (existsSync(path)) return path;
  }
  throw new Error("No Chrome found: set CHROME to its path");
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const drawMissing = async (missing: [string, Request][]): Promise<string[]> => {
  const server = await createServer({
    root: join(SITE, "images"),
    logLevel: "error",
    server: { port: 5198, strictPort: false },
  });
  await server.listen();
  const url = server.resolvedUrls!.local[0]!;
  const profile = mkdtempSync(join(tmpdir(), "mariner-images-"));
  const chrome = spawn(
    findChrome(),
    [
      "--headless",
      "--remote-debugging-port=0",
      "--use-angle=default",
      "--enable-unsafe-swiftshader",
      `--user-data-dir=${profile}`,
      "about:blank",
    ],
    { stdio: "ignore" },
  );
  const failures: string[] = [];
  try {
    const portFile = join(profile, "DevToolsActivePort");
    for (let i = 0; i < 100 && !existsSync(portFile); i++) await sleep(100);
    const port = readFileSync(portFile, "utf8").split("\n")[0];
    const pages = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    const socket = new WebSocket(pages.find((page: { type: string }) => page.type === "page").webSocketDebuggerUrl);
    await new Promise((resolve) => (socket.onopen = resolve));
    let id = 0;
    const pending = new Map<number, (message: { error?: { message: string }; result?: unknown }) => void>();
    socket.onmessage = ({ data }) => {
      const message = JSON.parse(String(data));
      pending.get(message.id)?.(message);
    };
    const send = (method: string, params: object = {}) =>
      new Promise<any>((resolve, reject) => {
        pending.set(++id, ({ error, result }) =>
          error ? reject(new Error(`${method}: ${error.message}`)) : resolve(result),
        );
        socket.send(JSON.stringify({ id, method, params }));
      });
    const evaluate = async (expression: string) => {
      const { result, exceptionDetails } = await send("Runtime.evaluate", {
        expression,
        awaitPromise: true,
        returnByValue: true,
      });
      if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
      return result.value;
    };
    // Wide enough for the large picture (1280 x 800) to be drawn whole.
    await send("Emulation.setDeviceMetricsOverride", { width: 1400, height: 900, deviceScaleFactor: 1, mobile: false });
    await send("Page.navigate", { url });
    for (let i = 0; i < 200 && !(await evaluate("typeof window.renderAll")).includes("function"); i++) await sleep(100);
    const requests = missing.map(([, request]) => request);
    const results: ({ png: string } | { error: string })[] = await evaluate(
      `window.renderAll(${JSON.stringify(requests)})`,
    );
    mkdirSync(PUBLIC, { recursive: true });
    results.forEach((result, i) => {
      const [name, { source }] = missing[i]!;
      if ("error" in result) failures.push(`${name} (${JSON.stringify(source.split("\n")[0])}): ${result.error}`);
      else writeFileSync(join(PUBLIC, name), Buffer.from(result.png.replace(/^data:image\/png;base64,/, ""), "base64"));
    });
  } finally {
    chrome.kill();
    await new Promise((resolve) => chrome.once("exit", resolve));
    rmSync(profile, { recursive: true, force: true });
    await server.close();
  }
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
