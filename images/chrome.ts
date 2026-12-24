/** Finds and starts a headless Chrome, for the picture build, the screenshot tool and the diagram check. */
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";

export const findChrome = (): string => {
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

export const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** One tab, driven over the DevTools protocol. */
export interface Tab {
  send(method: string, params?: object): Promise<any>;
  /** The value of an expression in the page, waited for if it is a promise. Throws what the page throws. */
  evaluate(expression: string): Promise<any>;
}

/** Runs `work` with a Chrome that opens tabs, and stops the Chrome when it is done. */
export const withChrome = async <T>(work: (openTab: () => Promise<Tab>) => Promise<T>): Promise<T> => {
  const profile = mkdtempSync(join(tmpdir(), "mariner-chrome-"));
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
  const sockets: WebSocket[] = [];
  try {
    const portFile = join(profile, "DevToolsActivePort");
    for (let i = 0; i < 100 && !existsSync(portFile); i++) await sleep(100);
    const port = readFileSync(portFile, "utf8").split("\n")[0];
    return await work(async () => {
      const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
      const socket = new WebSocket(target.webSocketDebuggerUrl);
      sockets.push(socket);
      await new Promise((resolve) => (socket.onopen = resolve));
      let id = 0;
      const pending = new Map<number, (message: { error?: { message: string }; result?: any }) => void>();
      socket.onmessage = ({ data }) => {
        const message = JSON.parse(String(data));
        pending.get(message.id)?.(message);
        pending.delete(message.id);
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
      return { send, evaluate };
    });
  } finally {
    for (const socket of sockets) socket.close();
    // Chrome writes to its profile until it has exited, so wait for that before removing the folder.
    const exited = new Promise((resolve) => chrome.once("exit", resolve));
    chrome.kill();
    await Promise.race([exited, sleep(5000)]);
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
};
