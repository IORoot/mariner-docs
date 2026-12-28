/**
 * Draws each live diagram on a page as it scrolls into view, and takes it away again when it scrolls out,
 * so that a long page holds only the few scenes a reader can see. Until a diagram is drawn its picture
 * shows in its place, and that picture is all a reader without scripts gets.
 */
import type { Camera, MarinerMap, View } from "mariner-js";
import { addPlayer, type DrawTyped, type Player } from "./typing.ts";

type Library = typeof import("./library.ts");
let mariner: Promise<Library> | undefined;
/** The address of the library, once it has failed to load. */
let failed: string | undefined;
/** The built chunk exports the library as `l`; the source module is the library itself. */
const asLibrary = (module: Library | { readonly l: Library }): Library => ("parse" in module ? module : module.l);
/** Loads the library the first time a diagram is needed, and again if that failed. */
const loadMariner = () => {
  // Chrome remembers for as long as the page is open that an address failed, so the next try needs another.
  mariner ??= (
    failed ? import(/* @vite-ignore */ `${failed}?${Date.now()}`).then(asLibrary) : import("./library.ts")
  ).catch((error) => {
    mariner = undefined;
    failed = /https?:\/\/\S+?\.js/.exec(String(error))?.[0];
    throw error;
  });
  return mariner!;
};

/** What the page holds for one live diagram: its source `pre`, and what is drawn in its place while it is shown. */
interface Slot {
  readonly holder: HTMLElement;
  readonly pre: HTMLElement;
  /** The play button on its code panel. */
  player?: Player | undefined;
  /** The element the diagram is drawn in, while it is on the page. */
  element?: HTMLElement | undefined;
  view?: View | undefined;
  /** Draws what has been typed of it, once it is drawn. */
  drawing?: Promise<DrawTyped | undefined> | undefined;
  /** An editable diagram's source is typed in its box: it redraws from that as the reader types. */
  editable?: boolean;
  /** Shows a Map in the diagram, once it is drawn, and the source that it was drawn from. */
  show?: ((map: MarinerMap, refit?: boolean) => void) | undefined;
  shown?: string | undefined;
  /** The pause after the last key, before an editable diagram redraws. */
  timer?: number | undefined;
}

/** The source of a diagram: the text of its code, or what is typed in an editable one's box. */
const sourceOf = (pre: HTMLElement): string =>
  pre instanceof HTMLTextAreaElement ? pre.value : (pre.textContent ?? "");

/** Shows, under an editable diagram, why its source does not parse. Nothing shows once it does. */
const setError = (slot: Slot, message?: string): void => {
  let note = slot.holder.querySelector<HTMLElement>(".mariner-error");
  if (!message) {
    note?.remove();
    return;
  }
  if (!note) {
    note = document.createElement("p");
    note.className = "mariner-error";
    note.setAttribute("role", "status");
    slot.holder.append(note);
  }
  note.textContent = message;
};

/**
 * Redraws an editable diagram from what is typed in its box, once the reader has paused. A source that does not parse
 * leaves the last diagram drawn, with the reason under it.
 */
const redraw = async (slot: Slot): Promise<void> => {
  const source = sourceOf(slot.pre);
  if (!slot.element) return;
  // The first source did not parse, so there is no Map to update: draw it again from scratch.
  if (!slot.show) {
    take(slot);
    slot.drawing = draw(slot);
    return;
  }
  if (source === slot.shown) return;
  const { parse } = await loadMariner();
  let map: MarinerMap;
  try {
    map = await parse(source);
  } catch (error) {
    if (sourceOf(slot.pre) === source) setError(slot, error instanceof Error ? error.message : String(error));
    return;
  }
  // A later key has its own redraw, which takes this one's place.
  if (sourceOf(slot.pre) !== source || !slot.show) return;
  setError(slot);
  slot.shown = source;
  slot.show(map, true);
};

/**
 * Fits a diagram to its frame, and again when the frame changes size, until the reader moves the camera. Returns what
 * draws another Map in its place: with the camera where it is, or fitted to the new Map if `refit` is set.
 */
const keepFramed = (view: View, element: HTMLElement, map: MarinerMap, { frameMap, lookAt, setMapStill }: Library) => {
  let framed: Camera | undefined;
  let size = "";
  let shown = map;
  const isFramed = () => view.getViewState().camera === framed;
  const fit = () => {
    const { clientWidth: width, clientHeight: height } = element;
    // The observer calls it once without a change.
    if (!width || !height || size === `${width} ${height}` || (framed && !isFramed())) return;
    size = `${width} ${height}`;
    const framing = frameMap(map, { width, height });
    if (!framing) return;
    lookAt(view, element, framing);
    // Labels keep the places they found under the last camera. Drawn again, each has the best place under this one.
    view.setMap(shown);
    framed = view.getViewState().camera;
  };
  // Now, as the diagram is about to be shown. The observer goes with the element: nothing else holds on to it.
  fit();
  new ResizeObserver(fit).observe(element);
  return (next: MarinerMap, refit = false) => {
    const wasFramed = isFramed();
    shown = next;
    // An edited diagram grows and shrinks, so it is fitted again unless the reader has moved the camera.
    if (refit && wasFramed) {
      map = next;
      size = "";
      view.setMap(next);
      // Drawing it replaced the camera, which would read as the reader having moved it.
      framed = undefined;
      fit();
      return;
    }
    setMapStill(view, next);
    if (wasFramed) framed = view.getViewState().camera;
  };
};

/**
 * Draws the part of a diagram that has been typed. Everything comes from the finished Map, so that it is where it ends
 * up: part of a Source would be laid out differently, and links name nodes that may be written after them.
 */
const drawTyped = (
  map: MarinerMap,
  source: string,
  setMap: (map: MarinerMap) => void,
  { sourceSpans }: Library,
): DrawTyped => {
  /** Where the line that an element is written on ends: a statement is one line, but for a platform's block. */
  const endOf = (kind: "node" | "link", id: string): number => {
    const end = source.indexOf("\n", sourceSpans(source, map, { kind, id })[0]?.start);
    return end < 0 ? source.length : end;
  };
  const ends = new Map(map.nodes.map(({ id }) => [id, endOf("node", id)]));
  const linkEnds = map.links.map(({ id, from, to }) =>
    Math.max(endOf("link", id), ...[from, to].map((end) => (end === undefined ? 0 : ends.get(end)!))),
  );
  let drawn = map.nodes.length + map.links.length;
  return (count) => {
    const isTyped = (id: string) => ends.get(id)! <= count;
    const links = map.links.filter((_, index) => linkEnds[index]! <= count);
    const typed = map.nodes.filter(({ id }) => isTyped(id)).length + links.length;
    if (typed === drawn) return;
    drawn = typed;
    // An empty platform is drawn otherwise than one with something on it: until its contents are typed, blank Text
    // holds their places. Under other ids, or Mariner would slide each one from its Text to where it is drawn.
    const nodes = map.nodes.flatMap((node) => {
      if (isTyped(node.id)) return [node];
      const { id, parent, position, size } = node;
      return parent !== undefined && isTyped(parent)
        ? [{ id: `${id} `, parent, position, size, type: "text", label: " " }]
        : [];
    });
    // shortcut: a link to a collapsed platform is routed afresh round what is drawn so far, so it may shift; fix its
    // route if an example ever shows it.
    setMap({ ...map, nodes, links });
  };
};

/** Draws a diagram behind its picture, then shows it in the picture's place. If it can't be drawn, the picture stays. */
const draw = async (slot: Slot): Promise<DrawTyped | undefined> => {
  const element = document.createElement("div");
  element.className = "mariner";
  element.style.height = slot.pre.dataset.height!;
  // Before the source, which an editable diagram's box follows.
  slot.holder.insertBefore(element, slot.pre);
  slot.element = element;
  /** It may scroll away meanwhile. */
  const isWanted = () => slot.element === element;
  try {
    const library = await loadMariner();
    const { parse, render } = library;
    const source = sourceOf(slot.pre);
    // A source that doesn't parse goes to `render` as it is, which shows what is wrong.
    const map = await parse(source).catch(() => undefined);
    if (!isWanted()) return undefined;
    const view = await render(map ?? source, element, { labels: true });
    if (!isWanted()) {
      view?.dispose();
      return undefined;
    }
    slot.view = view;
    let drawing: DrawTyped | undefined;
    if (!map) slot.player?.remove();
    else if (view && slot.editable) {
      slot.show = keepFramed(view, element, map, library);
      slot.shown = source;
    } else if (view) drawing = drawTyped(map, source, keepFramed(view, element, map, library), library);
    else throw new Error(element.textContent ?? "");
    slot.holder.classList.add("is-live");
    // Typing that happened while it was being drawn has not reached it yet.
    if (slot.show) void redraw(slot);
    return drawing;
  } catch (error) {
    if (isWanted()) take(slot);
    reportError(error);
    return undefined;
  }
};

/** Takes a diagram away, ends its animation, and puts its picture back in its place. */
const take = (slot: Slot): void => {
  slot.player?.stop();
  slot.view?.dispose();
  slot.view = undefined;
  slot.drawing = undefined;
  slot.show = undefined;
  slot.shown = undefined;
  slot.element?.remove();
  slot.element = undefined;
  slot.holder.classList.remove("is-live");
};

/** The diagrams on the page, by what is watched for each: its example, as the button may be a long way below it. */
const slots = new Map<Element, Slot>();
let observer: IntersectionObserver | undefined;

/** Starts the observer, once, for the diagrams on the page that is shown now. */
export const drawLive = (): void => {
  for (const slot of slots.values()) {
    take(slot);
    slot.player?.remove();
  }
  slots.clear();
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        const slot = slots.get(target);
        if (!slot) continue;
        if (!isIntersecting) take(slot);
        else if (!slot.element) slot.drawing = draw(slot);
      }
    },
    // A diagram is drawn a little before it reaches the reader, so that it is there when they arrive.
    { rootMargin: "300px 0px" },
  );
  observer.disconnect();
  for (const holder of document.querySelectorAll<HTMLElement>(".mariner-live")) {
    const pre = holder.querySelector<HTMLElement>("pre.mariner, textarea.mariner-input");
    if (!pre) continue;
    const example = holder.closest(".mariner-example");
    const slot: Slot = { holder, pre };
    const panel = example?.querySelector<HTMLElement>(".language-mariner-source");
    // Focus may bring a button into view, and a key press it, before the observer says so.
    if (panel) slot.player = addPlayer(panel, () => (slot.drawing ??= draw(slot)));
    if (pre instanceof HTMLTextAreaElement) {
      slot.editable = true;
      pre.addEventListener("input", () => {
        clearTimeout(slot.timer);
        slot.timer = window.setTimeout(() => void redraw(slot), 150);
      });
    }
    slots.set(example ?? holder, slot);
    observer.observe(example ?? holder);
  }
};
