/**
 * Puts a play button on a diagram's code panel. Pressed, it types the source out from the beginning, one character at a
 * time, and draws the diagram above from the statements typed so far, so that the reader sees the text and the picture
 * change together. It stops at the end, with both whole again.
 *
 * The code not typed yet stays on the page, unseen: the panel keeps its size and its highlighting, and the copy button,
 * which reads the page, copies the whole example.
 */

/** Milliseconds a character takes, and the last of a line. */
const CHARACTER_MS = 40;
const LINE_MS = 200;
/** The blank before the first character. */
const GAP_MS = 600;
/** The most that typing takes: a longer example is typed faster. */
const LONGEST_MS = 12000;
/** The most that one frame moves it on, so that it doesn't leap when the reader comes back to the tab. */
const FRAME_MS = 250;

const PAUSE_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
const PLAY_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';

/** Draws the diagram that the first `count` characters of the source make. */
export type DrawTyped = (count: number) => void;

export interface Player {
  /** Ends the animation, if there is one, with the code whole. The diagram is left as it is. */
  stop(): void;
  /** Takes the button away as well. */
  remove(): void;
}

/** Empties the panel, ready to type. Returns what shows the first `count` characters, and what puts it all back. */
const clearCode = (code: HTMLElement) => {
  const texts: Text[] = [];
  const walker = document.createTreeWalker(code, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) texts.push(node as Text);
  // Each piece of text is followed by a hidden element with the rest of it.
  const pieces = texts.map((typed) => {
    const rest = document.createElement("span");
    rest.className = "mariner-untyped";
    typed.after(rest);
    return { typed, rest, full: typed.data };
  });
  const caret = document.createElement("span");
  caret.className = "mariner-caret";
  caret.setAttribute("aria-hidden", "true");

  const reveal = (count: number): void => {
    let left = count;
    let last = pieces[0];
    for (const piece of pieces) {
      const { typed, rest, full } = piece;
      typed.data = full.slice(0, left);
      rest.textContent = full.slice(left);
      if (left > 0) last = piece;
      left = Math.max(0, left - full.length);
    }
    last?.typed.after(caret);
  };
  const restore = (): void => {
    reveal(Infinity);
    for (const { rest } of pieces) rest.remove();
    caret.remove();
  };
  return { reveal, restore };
};

/** When each character of `text` is typed, in ms from the start. */
const timesOf = (text: string): number[] => {
  let at = 0;
  const times = [...Array(text.length).keys()].map((i) => {
    const before = at;
    at += text[i] === "\n" ? LINE_MS : CHARACTER_MS;
    return before;
  });
  const scale = Math.min(1, LONGEST_MS / at);
  return times.map((time) => GAP_MS + time * scale);
};

/**
 * Adds the button to a code panel. `ready` waits for the panel's diagram to be drawn, and gives nothing if it no longer
 * is, or can't be.
 */
export const addPlayer = (panel: HTMLElement, ready: () => Promise<DrawTyped | undefined>): Player | undefined => {
  const code = panel.querySelector<HTMLElement>("pre code");
  if (!code) return undefined;

  const button = document.createElement("button");
  button.type = "button";
  button.className = "mariner-play";

  /** The animation, from the press of play to the end of the code: paused while no frame is asked for. */
  let playing: { frame?: number | undefined; step(now: number): void; restore(): void } | undefined;
  /** The press of play that is waiting for the diagram to be drawn. */
  let waiting: object | undefined;
  /** When the last frame was, if it was moving then. */
  let before: number | undefined;

  const showButton = () => {
    const isMoving = waiting !== undefined || playing?.frame !== undefined;
    const label = isMoving ? "Pause animation" : "Play animation";
    button.innerHTML = isMoving ? PAUSE_ICON : PLAY_ICON;
    button.title = label;
    button.setAttribute("aria-label", label);
  };

  const stop = () => {
    waiting = undefined;
    if (playing?.frame !== undefined) cancelAnimationFrame(playing.frame);
    playing?.restore();
    playing = undefined;
    showButton();
  };

  const start = (draw: DrawTyped) => {
    const times = timesOf(code.textContent ?? "");
    const { reveal, restore } = clearCode(code);
    let elapsed = 0;
    let count = 0;
    const show = () => {
      reveal(count);
      draw(count);
    };
    playing = {
      restore,
      step(now) {
        elapsed += Math.min(now - (before ?? now), FRAME_MS);
        before = now;
        const typed = count;
        while (count < times.length && times[count]! <= elapsed) count++;
        if (count !== typed) show();
        if (count < times.length) playing!.frame = requestAnimationFrame(playing!.step);
        else stop();
      },
    };
    show();
  };

  const resume = () => {
    before = undefined;
    playing!.frame = requestAnimationFrame(playing!.step);
  };

  button.addEventListener("click", async () => {
    if (waiting) waiting = undefined;
    else if (playing?.frame !== undefined) {
      cancelAnimationFrame(playing.frame);
      playing.frame = undefined;
    } else if (playing) resume();
    else {
      const press = {};
      waiting = press;
      showButton();
      const draw = await ready();
      // Another press, or scrolling away, has called it off.
      if (waiting !== press) return;
      waiting = undefined;
      if (draw) {
        start(draw);
        resume();
      }
    }
    showButton();
  });

  showButton();
  panel.append(button);
  return {
    stop,
    remove() {
      stop();
      button.remove();
    },
  };
};
