/**
 * Saves a screenshot of a page as headless Chrome draws it, so that a change to the site can be
 * checked by reading the picture. Live diagrams are drawn: the page waits for them to finish.
 *
 *   pnpm shot <url> <file.png> [width height] [wait ms]    (default 1280 x 800, wait 3000)
 *
 * Example: pnpm shot https://ioroot.github.io/mariner-docs/syntax/ /tmp/syntax.png
 */
import { writeFileSync } from "node:fs";
import { sleep, withChrome } from "./chrome.ts";

const [url, file, width = "1280", height = "800", wait = "3000"] = process.argv.slice(2);
if (!url || !file) {
  console.error("usage: pnpm shot <url> <file.png> [width height] [wait ms]");
  process.exit(2);
}

await withChrome(async (openTab) => {
  const { send, evaluate } = await openTab();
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
});
