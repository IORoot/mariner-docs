/**
 * Saves a screenshot of a page as headless Chrome draws it, so that a change to the site can be
 * checked by reading the picture. Live diagrams are drawn: the page waits for them to finish.
 *
 *   pnpm shot <url> <file.png> [width height] [wait ms]    (default 1280 x 800, wait 3000)
 *
 * Example: pnpm shot https://ioroot.github.io/mariner-docs/syntax/ /tmp/syntax.png
 */
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { findChrome } from "./chrome.ts";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const [url, file, width = "1280", height = "800", wait = "3000"] = process.argv.slice(2);
if (!url || !file) {
  console.error("usage: pnpm shot <url> <file.png> [width height] [wait ms]");
  process.exit(2);
}

const profile = mkdtempSync(join(tmpdir(), "mariner-shot-"));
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

try {
  const portFile = join(profile, "DevToolsActivePort");
  for (let i = 0; i < 100 && !existsSync(portFile); i++) await sleep(100);
  const port = readFileSync(portFile, "utf8").split("\n")[0];
  const pages = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  const page = pages.find((p: { type: string }) => p.type === "page");
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve) => (socket.onopen = resolve));

  let id = 0;
  const pending = new Map<number, (message: { error?: { message: string }; result?: any }) => void>();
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
  const evaluate = async (expression: string) =>
    (await send("Runtime.evaluate", { expression, returnByValue: true })).result?.value;

  await send("Emulation.setDeviceMetricsOverride", {
    width: Number(width),
    height: Number(height),
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send("Page.navigate", { url });
  for (let i = 0; i < 300 && (await evaluate("document.readyState")) !== "complete"; i++) await sleep(100);
  await sleep(Number(wait));

  const { data } = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(file, Buffer.from(data, "base64"));
  console.log(`saved ${file}`);
  socket.close();
} finally {
  // Chrome writes to its profile until it has exited, so wait for that before removing the folder.
  const exited = new Promise((resolve) => chrome.once("exit", resolve));
  chrome.kill();
  await Promise.race([exited, sleep(5000)]);
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
