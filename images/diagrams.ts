/**
 * Checks every live diagram on the built site as headless Chrome draws it, at desktop and phone widths: that it is
 * drawn, that nothing touches its frame's edge, that it is centred, and that it stays so when its frame changes size;
 * and that its play button types it out with nothing moving, pauses, and ends where it started. It measures the
 * canvas's pixels, the labels' boxes, the code and the button, and knows nothing of how the site does it.
 *
 *   pnpm check:diagrams                      builds the site, then checks every page
 *   node images/diagrams.ts syntax/links     checks only these pages, as last built
 */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { serve } from "vitepress";
import { DIST, filesUnder, read, SITE } from "../checks/lib.ts";
import { sleep, type Tab, withChrome } from "./chrome.ts";

const WIDTHS = { desktop: 1280, phone: 390 };
/** Tabs at work at once: more than this and they wait for the graphics card. */
const TABS = 4;
/** The least room, in px, between the diagram and its frame's edge. */
const MARGIN = 4;
/** How far off centre a diagram may be, as a share of its frame. */
const OFF_CENTRE = 0.05;

/** How many times faster than real time the diagrams play, or as fast as they can. */
const SPEED = 30;
/** Pixels that may differ between two pictures that are the same: an edge may be smoothed a little differently. */
const STRAY = 12;

/** Pixels that one link may hide of what is already drawn. */
const HIDDEN = 400;

/** A short example and a long one, each first on its page, and how long they take: 102 characters and 440. */
const TIMED = [
  { page: "syntax/index.html", seconds: 5.2 },
  { page: "index.html", seconds: 12.6 },
];

/** The page whose second diagram, a wide one, has its frame resized. A reader plays its first two. */
const RESIZED = "syntax/links.html";

/** What is drawn in one frame, in px from its top left. */
interface Measured {
  readonly source: string;
  readonly frame: { readonly width: number; readonly height: number };
  /** The box round all that is drawn, labels included. Absent if nothing is. */
  readonly box?: { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number };
}

/**
 * Runs in the page before its own scripts. Above a `speed` of 1, animation frames don't wait for the screen, and tell a
 * time that runs that many times as fast. The canvas keeps its pixels so that they can be read, and draws no lines
 * or points, which leaves out the grid behind the diagram.
 */
const prepare = (speed: number) => {
  if (speed > 1) {
    window.requestAnimationFrame = (callback) => window.setTimeout(() => callback(performance.now() * speed), 4);
    window.cancelAnimationFrame = (frame) => window.clearTimeout(frame);
  }
  const page = window as unknown as Page;
  page.errors = [];
  page.draws = 0;
  window.addEventListener("error", ({ message }) => page.errors.push(message));
  window.addEventListener("unhandledrejection", ({ reason }) => page.errors.push(String(reason)));
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText: async (text: string) => void (page.copied = text) },
  });
  const getContext = HTMLCanvasElement.prototype.getContext as (kind: string, options?: object) => any;
  (HTMLCanvasElement.prototype as any).getContext = function (this: HTMLCanvasElement, kind: string, options?: object) {
    return getContext.call(this, kind, kind === "webgl2" ? { ...options, preserveDrawingBuffer: true } : options);
  };
  for (const name of ["drawArrays", "drawElements"] as const) {
    const draw = WebGL2RenderingContext.prototype[name] as (...args: number[]) => void;
    WebGL2RenderingContext.prototype[name] = function (this: WebGL2RenderingContext, mode: number, ...rest: number[]) {
      page.draws++;
      if (mode >= this.TRIANGLES) draw.call(this, mode, ...rest);
    };
  }
};

/** What the check keeps in a page. */
interface Page {
  /** What went wrong in the page's scripts. */
  errors: string[];
  /** What was last copied. */
  copied?: string;
  /** How many times anything has been drawn. */
  draws: number;
}

/** What is drawn in one frame. */
interface Look {
  readonly width: number;
  readonly height: number;
  readonly pixels: Uint32Array;
  readonly background: number;
  /** 1 for each pixel that isn't background. */
  readonly ink: Uint8Array;
  /** The box round the ink, in the canvas's px. `left` is infinite if there is none. */
  readonly box: { left: number; top: number; right: number; bottom: number };
  /** The labels that show, as their text and box in the frame. */
  readonly labels: { text: string; left: number; top: number; right: number; bottom: number }[];
}

/** Runs in the page, as `lookAt`: reads the pixels and labels of a diagram. Nothing if it isn't drawn. */
const lookAt = (holder: HTMLElement): Look | undefined => {
  const canvas = holder.querySelector("canvas");
  if (!canvas?.width || !canvas.height) return undefined;
  const { width, height } = canvas;
  const context = new OffscreenCanvas(width, height).getContext("2d", { willReadFrequently: true })!;
  context.drawImage(canvas, 0, 0);
  const pixels = new Uint32Array(context.getImageData(0, 0, width, height).data.buffer);

  // The background is the commonest colour round the edge.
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
  const frame = holder.querySelector("div.mariner")!.getBoundingClientRect();
  const labels = [...holder.querySelectorAll<HTMLElement>('[data-mariner="label"]')]
    .filter((label) => label.style.opacity !== "0")
    .map((label) => {
      const at = label.getBoundingClientRect();
      return {
        text: label.textContent ?? "",
        left: at.left - frame.left,
        top: at.top - frame.top,
        right: at.right - frame.left,
        bottom: at.bottom - frame.top,
      };
    });
  return { width, height, pixels, background, ink, box, labels };
};

/** Runs in the page: scrolls to a diagram, waits until it stands still, and measures it. */
const measure = async (index: number, scroll = true): Promise<Measured> => {
  const holder = document.querySelectorAll<HTMLElement>(".mariner-live")[index]!;
  const source = holder.closest(".mariner-example")?.querySelector("code")?.textContent ?? "";

  const look = (): Measured => {
    const canvas = holder.querySelector("canvas");
    const frame = (holder.querySelector("div.mariner") ?? holder).getBoundingClientRect();
    const size = { width: frame.width, height: frame.height };
    const drawn = lookAt(holder);
    if (!canvas || !drawn || drawn.box.left === Infinity) return { source, frame: size };
    // The canvas may be larger than its frame by part of a pixel, or drawn with fewer.
    const shown = canvas.getBoundingClientRect();
    const scale = shown.width / drawn.width;
    const boxes = [
      {
        left: drawn.box.left * scale + shown.left - frame.left,
        right: drawn.box.right * scale + shown.left - frame.left,
        top: drawn.box.top * scale + shown.top - frame.top,
        bottom: drawn.box.bottom * scale + shown.top - frame.top,
      },
      ...drawn.labels,
    ];
    const box = {
      left: Math.min(...boxes.map((one) => one.left)),
      top: Math.min(...boxes.map((one) => one.top)),
      right: Math.max(...boxes.map((one) => one.right)),
      bottom: Math.max(...boxes.map((one) => one.bottom)),
    };
    return { source, frame: size, box };
  };

  // Still when four looks in a row are alike: the font, icons and camera arrive after the first drawing.
  let last = look();
  for (let alike = 0, tries = 0; alike < 3 && tries < 150; tries++) {
    // Each time, as pictures that load above it push it down the page.
    if (scroll) holder.scrollIntoView({ block: "center", behavior: "instant" });
    await new Promise((resolve) => setTimeout(resolve, 60));
    const next = look();
    alike = next.box && JSON.stringify(next) === JSON.stringify(last) ? alike + 1 : 0;
    last = next;
  }
  return last;
};

/**
 * Runs in the page, on a diagram that `measure` has just left finished: plays it, pauses it part of the way, copies its code,
 * lets it end, plays it again and leaves it half typed for `leave`. Returns what goes wrong.
 */
const playThrough = async (index: number): Promise<string[]> => {
  const page = window as unknown as Page;
  const found = new Set<string>();
  const holder = document.querySelectorAll<HTMLElement>(".mariner-live")[index]!;
  const panel = holder.closest(".mariner-example")?.querySelector<HTMLElement>(".language-mariner-source");
  // The Renderers gallery shows no code, so has nothing to type.
  if (!panel) return [];
  const code = panel.querySelector("code")!;
  const copy = panel.querySelector<HTMLElement>("button.copy")!;
  const source = holder.querySelector("pre.mariner")?.textContent ?? code.textContent!;
  const button = [...panel.querySelectorAll("button")].find((one) => /animation/.test(one.ariaLabel ?? ""));
  if (!button) return ["has no play button"];

  const frames = async (count: number) => {
    for (let i = 0; i < count; i++) await new Promise((resolve) => requestAnimationFrame(resolve));
  };
  /** The code a reader sees. */
  const shown = () => code.innerText.trimEnd();
  const whole = source.trimEnd();
  const isPlaying = () => button.ariaLabel === "Pause animation";
  /** How many pixels differ to the eye. */
  const difference = (a: Look, b: Look) => {
    if (a.pixels.length !== b.pixels.length) return Infinity;
    let count = 0;
    for (let i = 0; i < a.pixels.length; i++) {
      const [one, other] = [a.pixels[i]!, b.pixels[i]!];
      if (one !== other && [0, 8, 16].some((by) => Math.abs(((one >> by) & 255) - ((other >> by) & 255)) > 24)) count++;
    }
    return count;
  };
  /** A label is set at a whole pixel, and may round the other way. */
  const isThere = (a: Look["labels"][number], b: Look["labels"][number]) =>
    a.text === b.text && Math.abs(a.left - b.left) < 2 && Math.abs(a.top - b.top) < 2;
  const isSame = (a: Look, b: Look) =>
    difference(a, b) <= STRAY &&
    a.labels.length === b.labels.length &&
    a.labels.every((label, i) => isThere(label, b.labels[i]!));
  const expect = (isRight: boolean, problem: string) => void (isRight || found.add(problem));

  const finished = lookAt(holder)!;
  const height = panel.offsetHeight;
  expect(!isPlaying() && shown() === whole, "doesn't start finished");
  const at = button.getBoundingClientRect();
  const corner = panel.getBoundingClientRect();
  expect(
    corner.right - at.right <= 16 && corner.bottom - at.bottom <= 16 && at.top >= corner.top,
    "has its button out of the corner",
  );
  expect(code.parentElement!.getBoundingClientRect().right <= at.left, "has code under its button");
  const other = copy.getBoundingClientRect();
  expect(other.right <= at.left || other.bottom <= at.top, "has its copy button under its play button");

  /** Presses play, and waits for the code and diagram to clear. */
  const start = async () => {
    button.click();
    for (let i = 0; i < 5 && shown(); i++) await frames(1);
    expect(isPlaying(), "doesn't say it can be paused");
    expect(shown() === "" && lookAt(holder)?.box.left === Infinity, "doesn't clear when it is played");
  };
  button.focus();
  await start();

  let last = lookAt(holder)!;
  let text = "";
  let isPaused = false;
  let draws = page.draws;
  let typedLines = 1;
  /** What has been drawn before should still be there. */
  const checkDrawing = () => {
    const look = lookAt(holder)!;
    let gone = 0;
    for (let p = 0; p < last.ink.length; p++) if (last.ink[p] && look.pixels[p] === look.background) gone++;
    // A link has a border of the background's colour, which hides a little of what it reaches.
    const lines = text.split("\n");
    const isLink = lines.slice(typedLines - 1).some((line) => /^\s*\S+ \S*(--|-\.|==|\.\.)/.test(line));
    typedLines = lines.length;
    expect(
      gone <= (isLink ? HIDDEN : STRAY),
      `moves what it has drawn (${gone} px, by ${JSON.stringify(text.slice(-20))})`,
    );
    for (const label of look.labels) {
      // One that isn't there at the end has given way to others since, as labels do in a crowd.
      const places = finished.labels.filter((one) => one.text === label.text);
      const isInPlace = places.some((one) => isThere(one, label));
      expect(!places.length || isInPlace, `moves the label "${label.text}"`);
    }
    last = look;
  };
  for (let i = 0; isPlaying() && i < 2000; i++) {
    await frames(1);
    const next = shown();
    if (next === text) continue;
    expect(whole.startsWith(next.trimEnd()) && next.length > text.length, "doesn't type its code in order");
    text = next;
    if (draws !== page.draws) checkDrawing();
    draws = page.draws;
    expect(panel.offsetHeight === height, "changes the height of its code panel");

    if (!isPaused && text.length >= whole.length / 3 && isPlaying()) {
      isPaused = true;
      button.click();
      await frames(2);
      expect(!isPlaying(), "doesn't say it can be resumed");
      const [stoppedAt, still] = [shown(), lookAt(holder)!];
      copy.click();
      await frames(4);
      expect(page.copied === whole, "doesn't copy its whole code while it is typed");
      expect(shown() === stoppedAt && isSame(still, lookAt(holder)!), "doesn't stand still while it is paused");
      button.click();
      expect(isPlaying(), "doesn't resume");
      text = stoppedAt;
    }
  }
  expect(isPaused, "was never seen half typed");
  await frames(5);
  expect(!isPlaying() && shown() === whole, "doesn't stop with its whole code");
  expect(isSame(finished, lookAt(holder)!), "doesn't end as it started");
  expect(document.activeElement === button, "loses the keyboard focus");

  await start();
  for (let i = 0; i < 100 && !shown(); i++) await frames(1);
  button.click();
  expect(!isPlaying() && shown().length < whole.length, "can't be paused the second time");
  for (const error of page.errors.splice(0)) found.add(`throws "${error}"`);
  return [...found];
};

/** Runs in the page: scrolls away from diagrams that were left half typed. Returns those that aren't whole again. */
const leave = async (from: number, to: number): Promise<number[]> => {
  // Room to scroll in, however short the page.
  document.body.style.paddingBottom = "4000px";
  window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" });
  const isLeft = (holder: Element) => {
    const code = holder.closest(".mariner-example")?.querySelector("code");
    const isWhole = !code || code.innerText.trimEnd() === holder.querySelector("pre.mariner")?.textContent?.trimEnd();
    const isEnded = !holder.closest(".mariner-example")?.querySelector('[aria-label="Pause animation"]');
    return !holder.querySelector("canvas") && isWhole && isEnded;
  };
  const holders = [...document.querySelectorAll(".mariner-live")];
  for (let i = 0; i < 100 && !holders.every(isLeft); i++) await new Promise((resolve) => setTimeout(resolve, 20));
  return holders.flatMap((holder, index) => (index >= from && index < to && !isLeft(holder) ? [index] : []));
};

const resize = (tab: Tab, width: number) =>
  tab.send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: false });

const open = async (tab: Tab, url: string, width: number) => {
  await resize(tab, width);
  await tab.send("Page.navigate", { url });
  for (let i = 0; i < 200; i++) {
    // Not the page before it, and with its diagrams there.
    if (await tab.evaluate(`location.href === ${JSON.stringify(url)} && document.readyState === "complete"`)) return;
    await sleep(50);
  }
  throw new Error(`${url} did not load`);
};

const playIn = (tab: Tab, index: number): Promise<string[]> => tab.evaluate(`(${playThrough})(${index})`);

const measureIn = (tab: Tab, index: number, scroll = true): Promise<Measured> =>
  tab.evaluate(`(${measure})(${index}, ${scroll})`);

/** What is wrong with a diagram's place in its frame. */
const problems = ({ source, frame, box }: Measured): string[] => {
  if (!box) return ["nothing is drawn"];
  // A camera saved in the diagram's own Header says where to look, so its place is its author's choice.
  if (/%%\{[^}]*\bcamera:/.test(source)) return [];
  const found: string[] = [];
  const room = { left: box.left, top: box.top, right: frame.width - box.right, bottom: frame.height - box.bottom };
  const touching = Object.entries(room).filter(([, px]) => px < MARGIN);
  if (touching.length) found.push(`touches the ${touching.map(([side]) => side).join(", ")} of its frame`);
  const across = (room.left - room.right) / 2 / frame.width;
  const down = (room.top - room.bottom) / 2 / frame.height;
  if (Math.max(Math.abs(across), Math.abs(down)) > OFF_CENTRE)
    found.push(`is off centre by ${Math.round(across * 100)}% across, ${Math.round(down * 100)}% down`);
  return found;
};

const buttonOf = (index: number) =>
  `[...document.querySelectorAll(".mariner-example")][${index}].querySelector('[aria-label$=" animation"]')`;
/** The code of an example that a reader sees. */
const codeOf = (tab: Tab, index: number): Promise<string> =>
  tab.evaluate(`document.querySelectorAll(".mariner-example code")[${index}].innerText.trimEnd()`);
const isPlaying = (tab: Tab, index: number): Promise<boolean> =>
  tab.evaluate(`${buttonOf(index)}.ariaLabel === "Pause animation"`);
/** Waits for something to be so, up to a number of seconds. */
const until = async (isSo: () => Promise<boolean>, seconds = 5) => {
  for (const end = performance.now() + seconds * 1000; performance.now() < end; await sleep(10))
    if (await isSo()) return true;
  return false;
};

/**
 * What is wrong when the frame of a page's second diagram narrows from a desktop's to a phone's: it should fit again,
 * unless the reader has moved it, and then it should be left as it is. The same goes for one that is half typed.
 */
const resizeProblems = async (tab: Tab, url: string): Promise<string[]> => {
  const found: string[] = [];
  const canvas = `document.querySelectorAll(".mariner-live")[1].querySelector("canvas")`;
  for (const isPlayed of [false, true]) {
    for (const isMoved of [false, true]) {
      const when = isPlayed ? " half typed" : "";
      await open(tab, url, WIDTHS.desktop);
      let before = await measureIn(tab, 1);
      const code = await codeOf(tab, 1);
      if (isPlayed) {
        await tab.evaluate(`(async () => {
          ${buttonOf(1)}.click();
          const code = document.querySelectorAll(".mariner-example code")[1];
          while (code.innerText.trimEnd().length !== 0) await new Promise((resolve) => setTimeout(resolve));
          while (code.innerText.length < ${code.length / 2}) await new Promise((resolve) => setTimeout(resolve));
          ${buttonOf(1)}.click();
        })()`);
        if ((await codeOf(tab, 1)) === code) found.push("wasn't caught half typed");
      }
      /** Plays the rest. */
      const finish = async () => {
        if (!isPlayed || (await codeOf(tab, 1)) === code) return;
        await tab.evaluate(`${buttonOf(1)}.click()`);
        if (!(await until(async () => !(await isPlaying(tab, 1))))) found.push("doesn't end");
      };
      if (isMoved) {
        const [x, y] = await tab.evaluate(
          `(({ left, top }) => [left + 200, top + 200])(${canvas}.getBoundingClientRect())`,
        );
        const mouse = (type: string, dx: number) =>
          tab.send("Input.dispatchMouseEvent", { type, x: x + dx, y, button: "left", buttons: 1, clickCount: 1 });
        await mouse("mousePressed", 0);
        await mouse("mouseMoved", 40);
        await mouse("mouseReleased", 40);
        await finish();
        const after = await measureIn(tab, 1);
        if (Math.abs(after.box!.left - before.box!.left - 40) > 2) found.push(`doesn't move as it is dragged${when}`);
        before = after;
      }
      await tab.evaluate(`${canvas}.isSame = true`);
      await resize(tab, WIDTHS.phone);
      // Time for the frame to change before the rest is typed.
      await measureIn(tab, 1);
      await finish();
      const after = await measureIn(tab, 1);
      if (!(await tab.evaluate(`${canvas}.isSame === true`)))
        found.push(`is drawn afresh when its frame narrows${when}`);
      if (!isMoved) found.push(...problems(after).map((problem) => `${problem} once its frame narrows${when}`));
      // As tall as it was, so at the same zoom.
      else if (Math.abs(after.box!.bottom - before.box!.bottom) > 1 || Math.abs(after.box!.top - before.box!.top) > 1)
        found.push(`loses the reader's view when its frame narrows${when}`);
    }
  }
  return found;
};

/** Plays a page's first diagram at the speed a reader sees. */
const timeProblems = async (tab: Tab, { page, seconds }: (typeof TIMED)[number]): Promise<string[]> => {
  await open(tab, `${origin}${page}`, WIDTHS.desktop);
  await measureIn(tab, 0);
  const code = await codeOf(tab, 0);
  if (await isPlaying(tab, 0)) return ["plays before it is asked to"];
  const from = performance.now();
  await tab.evaluate(`${buttonOf(0)}.click()`);
  await until(() => isPlaying(tab, 0));
  await until(async () => !(await isPlaying(tab, 0)), 30);
  const took = (performance.now() - from) / 1000;
  console.log(`${page} takes ${took.toFixed(1)} s to type, for ${seconds} s`);
  if ((await codeOf(tab, 0)) !== code) return ["doesn't end with its whole code"];
  return Math.abs(took - seconds) > seconds / 10 ? [`takes ${took.toFixed(1)} s to type, not ${seconds} s`] : [];
};

/** A reader at the keyboard, with two diagrams playing, who scrolls about and goes to another page. All at real speed. */
const readerProblems = async (tab: Tab, url: string): Promise<string[]> => {
  const found: string[] = [];
  const expect = (isRight: boolean, problem: string) => void (isRight || found.push(problem));
  // Or the keys go to whichever tab was opened last.
  await tab.send("Page.bringToFront");
  await open(tab, url, WIDTHS.desktop);
  await measureIn(tab, 0);
  const codes = [await codeOf(tab, 0), await codeOf(tab, 1)];
  const press = async (key: string, code: string, text: string) => {
    for (const type of ["keyDown", "keyUp"])
      await tab.send("Input.dispatchKeyEvent", { type, key, code, text, windowsVirtualKeyCode: text.charCodeAt(0) });
  };
  await tab.evaluate(`${buttonOf(1)}.focus()`);
  await press("Enter", "Enter", "\r");
  expect(await until(() => isPlaying(tab, 1)), "doesn't play with Enter");
  await press(" ", "Space", " ");
  expect(await until(async () => !(await isPlaying(tab, 1))), "doesn't pause with Space");
  const paused = await codeOf(tab, 1);

  await tab.evaluate(`${buttonOf(0)}.click()`);
  await until(async () => (await codeOf(tab, 0)).length > 5 && (await codeOf(tab, 0)) !== codes[0]);
  expect((await codeOf(tab, 1)) === paused, "types when another diagram plays");
  await tab.evaluate(`${buttonOf(1)}.click()`);
  await until(async () => (await codeOf(tab, 1)).length > paused.length + 5);
  // The first is short, and may have come to its end.
  const isRunning = (await isPlaying(tab, 0)) || (await codeOf(tab, 0)) === codes[0];
  expect(isRunning && (await isPlaying(tab, 1)), "stops when another diagram plays");

  await tab.evaluate(`(async () => {
    for (let i = 0; i < 20; i++) {
      window.scrollTo({ top: i % 2 ? 0 : 6000, behavior: "instant" });
      await new Promise((resolve) => setTimeout(resolve, 10 * (i % 7)));
    }
  })()`);
  const back = await measureIn(tab, 0);
  expect(!problems(back).length, "isn't drawn again after a lot of scrolling");
  await sleep(300);
  for (const index of [0, 1])
    expect(
      (await codeOf(tab, index)) === codes[index] && !(await isPlaying(tab, index)),
      "isn't whole again after a lot of scrolling",
    );

  await tab.evaluate(`${buttonOf(0)}.click()`);
  await until(async () => (await codeOf(tab, 0)) !== codes[0]);
  await tab.evaluate(
    `document.querySelector('.VPSidebar a[href$="/syntax/platforms"], .VPSidebar a[href$="/syntax/platforms.html"]').click()`,
  );
  await until(() =>
    tab.evaluate(`document.querySelector("h1")?.textContent.startsWith("Platforms") && !!${buttonOf(0)}`),
  );
  expect(!problems(await measureIn(tab, 0)).length, "leaves the next page's diagram undrawn");
  await tab.evaluate("history.back()");
  await until(() => tab.evaluate(`document.querySelector("h1")?.textContent.startsWith("Links") && !!${buttonOf(0)}`));
  const again = await measureIn(tab, 0);
  expect(!problems(again).length, "isn't drawn when its page is opened again");
  expect((await codeOf(tab, 0)) === codes[0], "isn't whole when its page is opened again");
  const buttons = await tab.evaluate(`document.querySelectorAll('[aria-label$=" animation"]').length`);
  const examples = await tab.evaluate(`document.querySelectorAll(".mariner-example .mariner-live").length`);
  expect(buttons === examples, "doesn't have one button");
  for (const error of await tab.evaluate("window.errors")) found.push(`throws "${error}"`);
  return found;
};

const only = process.argv.slice(2);
const pages = filesUnder(DIST, [".html"])
  .map((path) => ({ page: path.slice(DIST.length + 1), count: read(path).split('class="mariner-live"').length - 1 }))
  .filter(({ page, count }) => count > 0 && (!only.length || only.includes(page.replace(/\.html$/, ""))));
if (!pages.length) throw new Error(existsSync(DIST) ? "no such page has a live diagram" : "build the site first");

const started = performance.now();
const base = process.env.SITE_BASE ?? "/";
const server = await serve({ root: SITE, port: 0 });
const origin = `http://localhost:${(server.server.address() as { port: number }).port}${base}`;
let checked = 0;
const failures: string[] = [];

await withChrome(async (openTab) => {
  /** A stretch of a page's diagrams at one width: a long page is shared between tabs. */
  const jobs = pages.flatMap(({ page, count }) =>
    Object.entries(WIDTHS).flatMap(([name, width]) =>
      Array.from({ length: Math.ceil(count / 12) }, (_, i) => ({
        page,
        name,
        width,
        from: i * 12,
        to: Math.min(count, (i + 1) * 12),
      })),
    ),
  );
  const resized = pages.some(({ page }) => page === RESIZED);
  // The longest first, so that none is left running alone at the end.
  jobs.sort((a, b) => b.to - b.from - (a.to - a.from));
  const timed = TIMED.filter((one) => pages.some(({ page }) => page === one.page));
  await Promise.all(
    Array.from({ length: TABS }, async (_, number) => {
      const real = await openTab();
      await real.send("Page.enable");
      await real.send("Page.addScriptToEvaluateOnNewDocument", {
        source: `(${prepare})(1); const lookAt = ${lookAt};`,
      });
      for (const one of timed.filter((_, i) => i === number))
        for (const problem of await timeProblems(real, one)) failures.push(`${one.page}, diagram 1 ${problem}`);
      if (resized && number === 0) {
        await real.send("Emulation.setEmulatedMedia", {
          features: [{ name: "prefers-reduced-motion", value: "reduce" }],
        });
        for (const problem of await readerProblems(real, `${origin}${RESIZED}`))
          failures.push(`${RESIZED}, a diagram ${problem}`);
      }
      await real.send("Page.navigate", { url: "about:blank" });

      const tab = await openTab();
      await tab.send("Page.enable");
      await tab.send("Page.addScriptToEvaluateOnNewDocument", {
        source: `(${prepare})(${SPEED}); const STRAY = ${STRAY}, HIDDEN = ${HIDDEN}; const lookAt = ${lookAt};`,
      });
      // Traffic doesn't move, and the play buttons are there all the same.
      await tab.send("Emulation.setEmulatedMedia", {
        features: [{ name: "prefers-reduced-motion", value: "reduce" }],
      });
      if (resized && number === 2) {
        for (const problem of await resizeProblems(tab, `${origin}${RESIZED}`))
          failures.push(`${RESIZED}, diagram 2 ${problem}`);
      }
      for (let job = jobs.shift(); job; job = jobs.shift()) {
        await open(tab, `${origin}${job.page}`, job.width);
        for (let index = job.from; index < job.to; index++) {
          const measured = await measureIn(tab, index);
          checked++;
          if (process.env.VERBOSE) console.log(job.page, job.name, index + 1, JSON.stringify(measured));
          for (const problem of [...problems(measured), ...(await playIn(tab, index))])
            failures.push(`${job.page} at ${job.name} width, diagram ${index + 1} ${problem}`);
        }
        for (const index of await tab.evaluate(`(${leave})(${job.from}, ${job.to})`))
          failures.push(
            `${job.page} at ${job.name} width, diagram ${index + 1} isn't whole again and released when it is scrolled away`,
          );
      }
    }),
  );
}).finally(() => server.server.close());

for (const failure of failures.sort()) console.log(`FAIL ${failure}`);
const seconds = Math.round((performance.now() - started) / 1000);
console.log(`diagrams: ${checked} checked on ${pages.length} pages in ${seconds} s, ${failures.length} problems`);
process.exit(failures.length ? 1 : 0);
