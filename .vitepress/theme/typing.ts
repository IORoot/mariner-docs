/**
 * Types a diagram's source out in its code panel, one character at a time, and redraws the diagram above it
 * from what has been typed so far, so that the reader sees the text and the picture change together. When it
 * has finished it holds the whole diagram for a few seconds, clears both, and starts again.
 *
 * The code panel keeps its highlighting: the text nodes the build made are emptied and refilled in place, so
 * only the text changes. A pause button in the panel's corner stops and restarts it.
 */
import type { MarinerMap, View } from "mariner-js";

/** Milliseconds between characters, the extra wait at the end of a line, the hold on the finished diagram, and the blank gap before a repeat. */
const CHARACTER_MS = 40;
const LINE_MS = 200;
const HOLD_MS = 5000;
const GAP_MS = 600;

const PAUSE_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
const PLAY_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';

/** What the page holds of a running animation. */
export interface Typing {
  /** Tells it whether its diagram is on screen: it stands still while it is not. */
  setVisible(visible: boolean): void;
  /** Ends it and puts the code panel back as the build made it. */
  stop(): void;
}

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Starts typing the code panel that goes with `holder`'s diagram into `view`. Returns nothing if the panel
 * is not there. `parse` reads what has been typed so far.
 */
export const startTyping = (
  holder: HTMLElement,
  view: View,
  parse: (source: string) => Promise<MarinerMap>,
  visible: boolean,
): Typing | undefined => {
  const panel = holder.closest(".mariner-example")?.querySelector<HTMLElement>(".language-mariner-source");
  const code = panel?.querySelector<HTMLElement>("pre code");
  if (!panel || !code) return undefined;

  // The panel's text nodes, and what each holds when it is fully typed.
  const nodes: Text[] = [];
  const walker = document.createTreeWalker(code, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) nodes.push(node as Text);
  const texts = nodes.map((node) => node.data);
  const full = texts.join("");
  if (!full) return undefined;

  // The panel keeps its full height while the text is cleared, so that the page below does not move.
  panel.style.minHeight = `${panel.offsetHeight}px`;

  const caret = document.createElement("span");
  caret.className = "mariner-caret vp-copy-ignore";
  caret.setAttribute("aria-hidden", "true");

  let stopped = false;
  let paused = false;
  let onScreen = visible;
  let waiting: (() => void)[] = [];

  const running = () => !paused && onScreen;
  const release = () => {
    const ready = waiting;
    waiting = [];
    for (const resolve of ready) resolve();
  };
  /** Resolves once it may go on: it is not paused and its diagram is on screen. */
  const gate = (): Promise<void> => (running() ? Promise.resolve() : new Promise((resolve) => waiting.push(resolve)));

  /** Waits `ms` milliseconds of running time: the clock stands still while it is paused or off screen. */
  const wait = async (ms: number): Promise<void> => {
    for (let left = ms; left > 0 && !stopped; ) {
      await gate();
      if (stopped) return;
      const step = Math.min(left, 100);
      await delay(step);
      left -= step;
    }
  };

  /** Fills the first `count` characters of the panel, and puts the caret after them. */
  const reveal = (count: number): void => {
    let left = count;
    let last = -1;
    nodes.forEach((node, index) => {
      const text = texts[index]!;
      const shown = Math.min(left, text.length);
      node.data = text.slice(0, shown);
      left -= shown;
      if (shown > 0) last = index;
    });
    const at = nodes[Math.max(last, 0)]!;
    if (last < 0) at.parentNode?.insertBefore(caret, at);
    else at.parentNode?.insertBefore(caret, at.nextSibling);
  };

  /** The last diagram drawn, as text, so that a character that changes nothing redraws nothing. */
  let drawn = "";
  /** Draws the diagram that the first `count` characters make. One that does not parse yet leaves the last one up. */
  const draw = async (count: number): Promise<void> => {
    try {
      const map = await parse(full.slice(0, count));
      const key = JSON.stringify(map);
      if (key === drawn || stopped) return;
      drawn = key;
      view.setMap(map, { labels: true });
    } catch {
      // Half a statement: the last whole diagram stays.
    }
  };

  const loop = async (): Promise<void> => {
    while (!stopped) {
      reveal(0);
      await draw(0);
      await wait(GAP_MS);
      for (let count = 1; count <= full.length && !stopped; count++) {
        await gate();
        if (stopped) return;
        reveal(count);
        // The diagram follows at the end of each word, not each letter, so that half a name is never drawn.
        if (count === full.length || /[\s"]/.test(full[count - 1]!)) await draw(count);
        await wait(full[count - 1] === "\n" ? LINE_MS : CHARACTER_MS);
      }
      await wait(HOLD_MS);
    }
  };

  const button = document.createElement("button");
  button.type = "button";
  button.className = "mariner-pause";
  const showButton = () => {
    const label = paused ? "Play animation" : "Pause animation";
    button.innerHTML = paused ? PLAY_ICON : PAUSE_ICON;
    button.title = label;
    button.setAttribute("aria-label", label);
  };
  showButton();
  button.addEventListener("click", () => {
    paused = !paused;
    showButton();
    if (running()) release();
  });
  panel.append(button);

  void loop();

  return {
    setVisible(next) {
      onScreen = next;
      if (running()) release();
    },
    stop() {
      stopped = true;
      release();
      nodes.forEach((node, index) => {
        node.data = texts[index]!;
      });
      caret.remove();
      button.remove();
      panel.style.minHeight = "";
    },
  };
};
