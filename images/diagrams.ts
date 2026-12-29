/**
 * Checks every live diagram on the built site as headless Chrome draws it, at desktop and phone widths: that it is
 * drawn, that nothing touches its frame's edge, that it is centred, and that it stays so when its frame changes size;
 * and that its play button types it out with nothing moving, pauses, and ends where it started. It measures the
 * canvas's pixels, the labels' boxes, the code and the button, and knows nothing of how the site does it.
 *
 * What fails has a second go by itself, and is only listed as SLOW if it is then fine.
 *
 *   pnpm check:diagrams                      builds the site, then checks every page
 *   node images/diagrams.ts syntax/links     checks only these pages, as last built
 */
import { sleep, type Tab } from "./chrome.ts";
import { tryTwice } from "./retry.ts";
import { type Box, checkSite, inkOf, open, PHONE, setLine, type Stretch } from "./site.ts";

const WIDTHS = { desktop: 1280, phone: PHONE };
/** The least room, in px, between the diagram and its frame's edge. */
const MARGIN = 4;
/** How far off centre a diagram may be, as a share of its frame. */
const OFF_CENTRE = 0.05;

/** How many times faster than real time the diagrams play, or as fast as they can. */
const SPEED = 30;
/** Pixels that may differ between two pictures that are the same: an edge may be smoothed a little differently. */
const STRAY = 12;

/** Jobs that may fail and have a second go, one at a time. If more do, the site is wrong and not just slow. */
const RETRIED = 8;

/** Pixels that one link may hide of what is already drawn, if they are still hidden at the end. */
const HIDDEN = 400;

/** A short example and a long one, each first on its page, and how long they take: 102 characters and 440. */
const TIMED = [
  { page: "syntax/index.html", seconds: 5.2 },
  { page: "index.html", seconds: 12.6 },
];

/** The page whose second diagram, a wide one, has its frame resized. A reader plays its first two, and loads its first. */
const RESIZED = "syntax/links.html";

/** What is drawn in one frame, in px from its top left. */
interface Measured {
  readonly source: string;
  readonly frame: { readonly width: number; readonly height: number };
  /** Whether it came to a stand still. */
  readonly isStill: boolean;
  /** The box round all that is drawn, labels included. Absent if nothing is. */
  readonly box?: Box;
}

/**
 * Runs in the page before its own scripts. Above a `speed` of 1, animation frames don't wait for the screen, and tell a
 * time that runs that many times as fast. The canvas keeps its pixels so that they can be read, and draws no lines
 * or points, which leaves out the grid behind the diagram.
 */
const prepare = (speed: number) => {
  if (speed > 1) {
    // All that wait for a frame get the same one, as on a screen: this check then sees each step that is typed.
    const waiting = new Map<number, FrameRequestCallback>();
    let id = 0;
    let isDue = false;
    const run = () => {
      isDue = false;
      const now = performance.now() * speed;
      for (const [frame, callback] of [...waiting]) {
        if (!waiting.delete(frame)) continue;
        try {
          callback(now);
        } catch (error) {
          reportError(error);
        }
      }
    };
    window.requestAnimationFrame = (callback) => {
      if (!isDue) window.setTimeout(run, 4);
      isDue = true;
      waiting.set(++id, callback);
      return id;
    };
    window.cancelAnimationFrame = (frame) => void waiting.delete(frame);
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
  readonly box: Box;
  /** The labels that show, as their text and box in the frame. */
  readonly labels: readonly (Box & { readonly text: string })[];
}

/** Runs in the page, as `readDiagram`: reads the pixels and labels of a diagram. Nothing if it isn't drawn. */
const readDiagram = (holder: HTMLElement): Look | undefined => {
  const canvas = holder.querySelector("canvas");
  if (!canvas?.width || !canvas.height || !canvas.checkVisibility({ visibilityProperty: true })) return undefined;
  const { width, height } = canvas;
  const context = new OffscreenCanvas(width, height).getContext("2d", { willReadFrequently: true })!;
  context.drawImage(canvas, 0, 0);
  const pixels = new Uint32Array(context.getImageData(0, 0, width, height).data.buffer);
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
  return { width, height, pixels, ...inkOf(pixels, width, height), labels };
};

/** Runs in the page: scrolls to a diagram, waits until it stands still, and measures it. */
const measure = async (index: number, scroll = true): Promise<Measured> => {
  const holder = document.querySelectorAll<HTMLElement>(".mariner-live")[index]!;
  const source = holder.closest(".mariner-example")?.querySelector("code")?.textContent ?? "";

  const look = (): Omit<Measured, "isStill"> => {
    const canvas = holder.querySelector("canvas");
    const frame = (holder.querySelector("div.mariner") ?? holder).getBoundingClientRect();
    const size = { width: frame.width, height: frame.height };
    const drawn = readDiagram(holder);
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
  let alike = 0;
  for (let tries = 0; alike < 3 && tries < 150; tries++) {
    // Each time, as pictures that load above it push it down the page.
    if (scroll) holder.scrollIntoView({ block: "center", behavior: "instant" });
    await new Promise((resolve) => setTimeout(resolve, 60));
    const next = look();
    alike = next.box && JSON.stringify(next) === JSON.stringify(last) ? alike + 1 : 0;
    last = next;
  }
  return { ...last, isStill: alike >= 3 };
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

  const finished = readDiagram(holder)!;
  const height = panel.offsetHeight;
  expect(!isPlaying() && shown() === whole, "doesn't start finished");
  const at = button.getBoundingClientRect();
  const corner = panel.getBoundingClientRect();
  expect(
    corner.right - at.right <= 16 && at.right <= corner.right && at.top - corner.top <= 16 && at.top >= corner.top,
    "has its button out of the top right corner",
  );
  expect(code.parentElement!.getBoundingClientRect().right <= at.left, "has code under its button");
  const other = copy.getBoundingClientRect();
  expect(other.right <= at.left, "has its copy button under its play button");

  /** Presses play, and waits for the code and diagram to clear. */
  const start = async () => {
    button.click();
    for (let i = 0; i < 5 && shown(); i++) await frames(1);
    expect(isPlaying(), "doesn't say it can be paused");
    expect(shown() === "" && readDiagram(holder)?.box.left === Infinity, "doesn't clear when it is played");
  };
  button.focus();
  await start();

  let last = readDiagram(holder)!;
  let text = "";
  let isPaused = false;
  let draws = page.draws;
  let typedLines = 1;
  const isIn = (label: Look["labels"][number], labels: Look["labels"]) => labels.some((one) => isThere(one, label));
  const count = (label: Look["labels"][number], labels: Look["labels"]) =>
    labels.filter((one) => one.text === label.text).length;
  /** What has been drawn before should still be there. */
  const checkDrawing = () => {
    const look = readDiagram(holder)!;
    let gone = 0;
    let hidden = 0;
    for (let p = 0; p < last.ink.length; p++) {
      if (!last.ink[p] || look.pixels[p] !== look.background) continue;
      if (finished.ink[p]) gone++;
      else hidden++;
    }
    // A link has a border of the background's colour, which hides a little of what it reaches, and still does at the end.
    const lines = text.split("\n");
    const isLink = lines.slice(typedLines - 1).some((line) => /^\s*\S+ \S*(--|-\.|==|\.\.)/.test(line));
    typedLines = lines.length;
    expect(
      gone <= STRAY && gone + hidden <= (isLink ? HIDDEN : STRAY),
      `moves what it has drawn (${gone} px, and ${hidden} that stay hidden, by ${JSON.stringify(text.slice(-20))})`,
    );
    // Mariner finds each label a place, and moves or hides one that a new label has taken the place of.
    const added = look.labels.filter(
      (label) => !isIn(label, last.labels) && count(label, look.labels) > count(label, last.labels),
    );
    for (const label of last.labels) {
      const isTaken = added.some(
        (one) => one.left < label.right && label.left < one.right && one.top < label.bottom && label.top < one.bottom,
      );
      if (isIn(label, look.labels) || isTaken) continue;
      const now = look.labels.find((one) => one.text === label.text && !isIn(one, last.labels));
      const where = now
        ? `by ${Math.round(now.left - label.left)}, ${Math.round(now.top - label.top)} px`
        : "out of sight";
      expect(false, `moves the label "${label.text}" ${where}, by ${JSON.stringify(text.slice(-20))}`);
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
      const [stoppedAt, still] = [shown(), readDiagram(holder)!];
      copy.click();
      await frames(4);
      expect(page.copied === whole, "doesn't copy its whole code while it is typed");
      expect(shown() === stoppedAt && isSame(still, readDiagram(holder)!), "doesn't stand still while it is paused");
      button.click();
      expect(isPlaying(), "doesn't resume");
      text = stoppedAt;
    }
  }
  expect(isPaused, "was never seen half typed");
  await frames(5);
  expect(!isPlaying() && shown() === whole, "doesn't stop with its whole code");
  expect(isSame(finished, readDiagram(holder)!), "doesn't end as it started");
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

/** Whether the reader's system asks for reduced motion. */
const setCalm = (tab: Tab, isCalm: boolean) =>
  tab.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: isCalm ? "reduce" : "" }],
  });

/** What has gone wrong in the page's scripts since this was last asked. */
const errorsIn = (tab: Tab): Promise<string[]> => tab.evaluate("window.errors.splice(0)");

const playIn = (tab: Tab, index: number): Promise<string[]> => tab.evaluate(`(${playThrough})(${index})`);

const measureIn = (tab: Tab, index: number, scroll = true): Promise<Measured> =>
  tab.evaluate(`(${measure})(${index}, ${scroll})`);

/** What is wrong with a diagram's place in its frame. */
const problems = ({ source, frame, isStill, box }: Measured): string[] => {
  if (!box) return ["nothing is drawn"];
  const found = isStill ? [] : ["never stands still"];
  const room = { left: box.left, top: box.top, right: frame.width - box.right, bottom: frame.height - box.bottom };
  const touching = Object.entries(room).filter(([, px]) => px < MARGIN);
  if (touching.length) found.push(`touches the ${touching.map(([side]) => side).join(", ")} of its frame`);
  // A camera saved in the diagram's own Header says where to look, so what it puts in the middle is its author's choice.
  if (/%%\{[^}]*\bcamera:/.test(source)) return found;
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
const timeProblems = async (tab: Tab, url: string, seconds: number): Promise<string[]> => {
  await setCalm(tab, false);
  await open(tab, url, WIDTHS.desktop);
  await measureIn(tab, 0);
  const code = await codeOf(tab, 0);
  if (await isPlaying(tab, 0)) return ["plays before it is asked to"];
  const from = performance.now();
  await tab.evaluate(`${buttonOf(0)}.click()`);
  await until(() => isPlaying(tab, 0));
  await until(async () => !(await isPlaying(tab, 0)), 30);
  const took = (performance.now() - from) / 1000;
  console.log(`${new URL(url).pathname} takes ${took.toFixed(1)} s to type, for ${seconds} s`);
  if ((await codeOf(tab, 0)) !== code) return ["doesn't end with its whole code"];
  return Math.abs(took - seconds) > seconds / 10 ? [`takes ${took.toFixed(1)} s to type, not ${seconds} s`] : [];
};

/** A reader at the keyboard, with two diagrams playing, who scrolls about and goes to another page. All at real speed. */
const readerProblems = async (tab: Tab, url: string): Promise<string[]> => {
  const found: string[] = [];
  const expect = (isRight: boolean, problem: string) => void (isRight || found.push(problem));
  await setCalm(tab, true);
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
  for (const error of await errorsIn(tab)) found.push(`throws "${error}"`);
  return found;
};

/** Where what draws the diagrams is, apart from the page's own scripts. */
const DRAWING = "*/assets/chunks/library.*";

/**
 * Runs in the page: watches a diagram until it is drawn, up to 10 s, and finds what a reader would see go wrong as it
 * takes its picture's place. `press` is how many times its play button is pressed meanwhile.
 */
const watchLoad = async (index: number, press: number): Promise<string[]> => {
  const found = new Set<string>();
  const holder = document.querySelectorAll<HTMLElement>(".mariner-live")[index]!;
  const button = holder.closest(".mariner-example")!.querySelector<HTMLElement>('[aria-label$=" animation"]')!;
  const picture = holder.querySelector("img")!;
  const { height } = holder.getBoundingClientRect();
  if (readDiagram(holder)) return ["is drawn before it can be watched"];
  for (let i = 1; i <= press; i++) {
    button.click();
    await new Promise((resolve) => setTimeout(resolve, 50));
    if (button.ariaLabel !== (i % 2 ? "Pause animation" : "Play animation"))
      found.add(i % 2 ? "doesn't show that it was pressed while it loads" : "can't be stopped while it loads");
  }
  if (readDiagram(holder)) found.add("is drawn before its button can be tried");
  for (const end = performance.now() + 10000; performance.now() < end; ) {
    await new Promise((resolve) => requestAnimationFrame(resolve));
    if (holder.getBoundingClientRect().height !== height) found.add("changes height as it loads");
    const isDrawn = readDiagram(holder) !== undefined;
    if (!isDrawn && !picture.checkVisibility()) found.add("is blank while it loads");
    if (isDrawn && picture.checkVisibility()) found.add("shows its picture and its drawing at once");
    if (!isDrawn) continue;
    if (press % 2) return [...found];
    const first = readDiagram(holder)!.box;
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const { box } = readDiagram(holder)!;
    const sides = ["left", "top", "right", "bottom"] as const;
    if (!sides.every((side) => Math.abs(first[side] - box[side]) <= 2)) found.add("is shown before it is framed");
    return [...found];
  }
  found.add("isn't drawn within 10 s");
  return [...found];
};

/** A page's first diagram on a slow line, on one that fails, and when it can't be drawn. */
const loadProblems = async (tab: Tab, url: string): Promise<string[]> => {
  const found: string[] = [];
  const expect = (isRight: boolean, problem: string) => void (isRight || found.push(problem));
  const holder = `document.querySelectorAll(".mariner-live")[0]`;
  const isDrawn = (): Promise<boolean> => tab.evaluate(`(readDiagram(${holder})?.box.left ?? Infinity) < Infinity`);
  const hasPicture = (): Promise<boolean> =>
    tab.evaluate(`!!${holder}.querySelector("img")?.checkVisibility() && !${holder}.querySelector("div.mariner")`);
  const hasButton = (): Promise<boolean> => tab.evaluate(`${buttonOf(0)}?.ariaLabel === "Play animation"`);
  const scrollTo = (top: number) =>
    tab.evaluate(`document.body.style.paddingBottom = "6000px"; scrollTo({ top: ${top}, behavior: "instant" })`);
  /** Scrolls away and back, to have it drawn again. `change` is what happens to the page between. */
  const comeBack = async (change = "") => {
    await scrollTo(6000);
    await sleep(200);
    await tab.evaluate(change);
    await scrollTo(0);
    await sleep(200);
  };
  await setCalm(tab, true);

  const slow = { latency: 700, speed: 4_000_000 };
  let code = "";
  for (const press of [0, 1, 2]) {
    await setLine(tab, slow);
    await open(tab, url, WIDTHS.desktop);
    code = await codeOf(tab, 0);
    found.push(...(await tab.evaluate(`(${watchLoad})(0, ${press})`)));
    if (press === 1)
      expect(
        (await until(async () => (await codeOf(tab, 0)) !== code)) && (await isPlaying(tab, 0)),
        "doesn't play once it has loaded",
      );
    else expect((await codeOf(tab, 0)) === code && (await hasButton()), "plays though it wasn't asked to");
  }

  await open(tab, url, WIDTHS.desktop);
  await tab.evaluate(`${buttonOf(0)}.click()`);
  await scrollTo(6000);
  await sleep(100);
  expect(await hasButton(), "still waits to play once it is scrolled away");
  await setLine(tab);
  await sleep(2000);
  await scrollTo(0);
  expect(await until(isDrawn), "isn't drawn after it was scrolled away while it loaded");
  expect((await hasButton()) && (await codeOf(tab, 0)) === code, "plays though it was scrolled away");
  for (const error of await errorsIn(tab)) found.push(`throws "${error}"`);

  await setLine(tab, { latency: 0, speed: -1 });
  await tab.send("Network.setBlockedURLs", { urls: [DRAWING] });
  await open(tab, url, WIDTHS.desktop);
  await sleep(500);
  expect(!(await isDrawn()), "is drawn though its scripts are blocked");
  expect(await hasPicture(), "loses its picture when it can't load");
  expect(await hasButton(), "loses its button when it can't load");
  await tab.evaluate(`${buttonOf(0)}.click()`);
  await sleep(500);
  expect((await hasPicture()) && (await hasButton()), "doesn't go back to its picture when play can't load it");
  await tab.send("Network.setBlockedURLs", { urls: [] });
  await tab.evaluate(`${buttonOf(0)}.click()`);
  expect(await until(isDrawn, 10), "isn't drawn when play is pressed after it couldn't load");
  expect(await until(async () => (await codeOf(tab, 0)) !== code, 10), "doesn't play after it couldn't load");
  await tab.send("Network.setBlockedURLs", { urls: [DRAWING] });
  await open(tab, url, WIDTHS.desktop);
  await sleep(500);
  await tab.send("Network.setBlockedURLs", { urls: [] });
  await comeBack();
  expect(await until(isDrawn, 10), "isn't drawn when it is scrolled back to after it couldn't load");
  await setLine(tab);
  await errorsIn(tab);

  await comeBack(
    "window.getContext = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = () => null",
  );
  expect(await until(hasPicture), "loses its picture when it can't be drawn");
  expect((await errorsIn(tab)).length > 0, "doesn't say why it can't be drawn");
  await comeBack("HTMLCanvasElement.prototype.getContext = window.getContext");
  expect(await until(isDrawn, 10), "isn't drawn again after it couldn't be");
  expect(await hasButton(), "has no button after it couldn't be drawn");

  await comeBack(`${holder}.querySelector("pre.mariner").textContent = "server web -->"`);
  expect(await until(async () => !(await tab.evaluate(`!!${buttonOf(0)}`))), "has a button though it doesn't parse");
  expect(!(await hasPicture()), "doesn't say that it doesn't parse");
  return found;
};

await checkSite("diagrams", async ({ pages, stretches, origin, failures, share }) => {
  const checkStretch = async (tab: Tab, { page, from, to }: Stretch, name: keyof typeof WIDTHS): Promise<string[]> => {
    const found: string[] = [];
    await open(tab, origin + page, WIDTHS[name]);
    const fail = (index: number, problem: string) =>
      found.push(`${page} at ${name} width, diagram ${index + 1} ${problem}`);
    for (let index = from; index < to; index++) {
      const measured = await measureIn(tab, index);
      if (process.env.VERBOSE) console.log(page, name, index + 1, JSON.stringify(measured));
      for (const problem of [...problems(measured), ...(await playIn(tab, index))]) fail(index, problem);
    }
    for (const index of await tab.evaluate(`(${leave})(${from}, ${to})`))
      fail(index, "isn't whole again and released when it is scrolled away");
    for (const error of await errorsIn(tab)) found.push(`${page} at ${name} width throws "${error}"`);
    return found;
  };

  /** Jobs at real speed, in a tab of their own, and at many times that. The longest are first, so that none ends alone. */
  interface Job {
    readonly name: string;
    /** Gives what is wrong. */
    readonly find: (real: Tab, fast: Tab) => Promise<string[]>;
  }
  const special = (page: string, index: number, find: Job["find"]): Job[] => {
    const name = `${page}, diagram ${index}`;
    return pages.some((one) => one.page === page)
      ? [{ name, find: async (real, fast) => (await find(real, fast)).map((problem) => `${name} ${problem}`) }]
      : [];
  };
  const jobs: Job[] = [
    ...special(RESIZED, 1, (real) => loadProblems(real, origin + RESIZED)),
    ...TIMED.flatMap(({ page, seconds }) => special(page, 1, (real) => timeProblems(real, origin + page, seconds))),
    ...special(RESIZED, 2, (_, fast) => resizeProblems(fast, origin + RESIZED)),
    ...special(RESIZED, 1, (real) => readerProblems(real, origin + RESIZED)),
    ...stretches
      .toSorted((a, b) => b.to - b.from - (a.to - a.from))
      .flatMap((stretch) =>
        (["desktop", "phone"] as const).map(
          (name): Job => ({
            name: `${stretch.page} at ${name} width, diagrams ${stretch.from + 1} to ${stretch.to}`,
            find: (_, fast) => checkStretch(fast, stretch, name),
          }),
        ),
      ),
  ];

  const openPair = async (openTab: () => Promise<Tab>) => {
    const [real, fast] = [await openTab(), await openTab()];
    for (const [tab, speed] of [
      [real, 1],
      [fast, SPEED],
    ] as const) {
      await tab.send("Page.enable");
      await tab.send("Page.addScriptToEvaluateOnNewDocument", {
        source: `(${prepare})(${speed}); const STRAY = ${STRAY}, HIDDEN = ${HIDDEN}; const inkOf = ${inkOf}; const readDiagram = ${readDiagram};`,
      });
    }
    // Traffic doesn't move, and the play buttons are there all the same.
    await setCalm(fast, true);
    return { real, fast };
  };

  const { failures: wrong, slow } = await tryTwice(
    jobs,
    (some, fail, isAgain) =>
      share(
        some,
        async (openTab) => {
          let { real, fast } = await openPair(openTab);
          return async (job) => {
            try {
              const found = await job.find(real, fast);
              if (found.length) fail(job, found);
              await real.send("Page.navigate", { url: "about:blank" });
            } catch (error) {
              fail(job, [`${job.name} stopped: ${String(error).split("\n")[0]}`]);
              // It may have left its tabs busy, or on a slow line.
              for (const tab of [real, fast]) await tab.send("Page.navigate", { url: "about:blank" });
              ({ real, fast } = await openPair(openTab));
            }
          };
        },
        // By itself, a slow page has the computer's whole attention.
        isAgain ? 1 : undefined,
      ),
    RETRIED,
  );
  failures.push(...wrong);
  for (const problem of slow) console.log(`SLOW ${problem}: fine on its second go`);
  return pages.reduce((sum, { pictures }) => sum + pictures.length * Object.keys(WIDTHS).length, 0);
});
