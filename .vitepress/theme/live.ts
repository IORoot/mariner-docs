/**
 * Draws each live diagram on a page as it scrolls into view, and takes it away again when it scrolls out,
 * so that a long page holds only the few scenes a reader can see. Until a diagram is drawn its picture
 * shows in its place, and that picture is all a reader without scripts gets.
 */
import type { Camera, MarinerMap, View } from "mariner-js";
import { sampleIcons } from "../icons.ts";
import { addPlayer, type DrawTyped, type Player } from "./typing.ts";

/** The Mariner module, loaded the first time a diagram is needed, with the docs' icons registered. */
const load = async () => {
  const [module, framing] = await Promise.all([import("mariner-js"), import("../frame.ts")]);
  module.registerIcons(sampleIcons);
  return { ...module, ...framing };
};
type Library = Awaited<ReturnType<typeof load>>;
let mariner: Promise<Library> | undefined;
const loadMariner = () => {
  mariner ??= load();
  return mariner;
};

/** What the page holds for one live diagram: its source `pre`, and what is drawn in its place while it is shown. */
interface Slot {
  readonly holder: HTMLElement;
  readonly pre: HTMLPreElement;
  /** The play button on its code panel. */
  player?: Player | undefined;
  /** The element the diagram is drawn in, while it is on the page. */
  element?: HTMLElement | undefined;
  view?: View | undefined;
  /** Draws what has been typed of it, once it is drawn. */
  drawing?: Promise<DrawTyped | undefined> | undefined;
}

/**
 * Fits a diagram to its frame, and again when the frame changes size, until the reader moves the camera. Returns what
 * draws another Map in its place, with the camera where it is.
 */
const keepFramed = (view: View, element: HTMLElement, map: MarinerMap, { frameMap, lookAt, setMapStill }: Library) => {
  let framed: Camera | undefined;
  let shown = map;
  const isFramed = () => view.getViewState().camera === framed;
  const fit = () => {
    const { clientWidth: width, clientHeight: height } = element;
    if (!width || !height || (framed && !isFramed())) return;
    const framing = frameMap(map, { width, height });
    if (!framing) return;
    lookAt(view, element, framing);
    // Labels keep the places they found under the last camera. Drawn again, each has the best place under this one.
    view.setMap(shown);
    framed = view.getViewState().camera;
  };
  // Calls it at once, too. Goes with the element: nothing else holds on to it.
  new ResizeObserver(fit).observe(element);
  return (next: MarinerMap) => {
    const wasFramed = isFramed();
    shown = next;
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

/** Draws a diagram in its place. */
const draw = async (slot: Slot): Promise<DrawTyped | undefined> => {
  const element = document.createElement("div");
  element.className = "mariner";
  // A diagram may ask for a taller frame with `data-height`; the default is 400px.
  element.style.height = slot.pre.dataset.height ?? "400px";
  slot.pre.replaceWith(element);
  slot.element = element;
  slot.holder.classList.add("is-live");
  const library = await loadMariner();
  const { parse, render } = library;
  const source = slot.pre.textContent ?? "";
  // A source that doesn't parse goes to `render` as it is, which shows what is wrong.
  const map = await parse(source).catch(() => undefined);
  const view = await render(map ?? source, element, { labels: true });
  // It may have scrolled away meanwhile.
  if (!view || !map || slot.element !== element) {
    view?.dispose();
    // There is nothing to play without a diagram.
    if (slot.element === element) slot.player?.remove();
    return undefined;
  }
  slot.view = view;
  return drawTyped(map, source, keepFramed(view, element, map, library), library);
};

/** Takes a diagram away, ends its animation, and puts its picture back in its place. */
const take = (slot: Slot): void => {
  slot.player?.stop();
  slot.view?.dispose();
  slot.view = undefined;
  slot.drawing = undefined;
  if (slot.element?.isConnected) slot.element.replaceWith(slot.pre);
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
    const pre = holder.querySelector<HTMLPreElement>("pre.mariner");
    if (!pre) continue;
    const example = holder.closest(".mariner-example");
    const slot: Slot = { holder, pre };
    const panel = example?.querySelector<HTMLElement>(".language-mariner-source");
    // Focus may bring a button into view, and a key press it, before the observer says so.
    if (panel) slot.player = addPlayer(panel, () => (slot.drawing ??= draw(slot)));
    slots.set(example ?? holder, slot);
    observer.observe(example ?? holder);
  }
};
