/**
 * Draws each live diagram on a page as it scrolls into view, and takes it away again when it scrolls out,
 * so that a long page holds only the few scenes a reader can see. Until a diagram is drawn its picture
 * shows in its place, and that picture is all a reader without scripts gets.
 */
import type { View } from "mariner-js";
import { centringPan } from "../centre.ts";
import { sampleIcons } from "../icons.ts";
import { startTyping, type Typing } from "./typing.ts";

/** The Mariner module, loaded the first time a diagram is needed, with the docs' icons registered. */
let mariner: Promise<typeof import("mariner-js")> | undefined;
const loadMariner = () => {
  mariner ??= import("mariner-js").then((module) => {
    module.registerIcons(sampleIcons);
    return module;
  });
  return mariner;
};

/** What the page holds for one live diagram: its source `pre`, and what is drawn in its place while it is shown. */
interface Slot {
  readonly holder: HTMLElement;
  readonly pre: HTMLPreElement;
  /** The element the diagram is drawn in, while it is on the page. */
  element?: HTMLElement | undefined;
  view?: View | undefined;
  /** The typing animation, for a diagram that has one, while it runs. */
  typing?: Typing | undefined;
  /** Whether it is in view now, so that a draw which finishes late knows to stand down. */
  visible: boolean;
}

const slots = new Map<HTMLElement, Slot>();
let observer: IntersectionObserver | undefined;

/** Draws a diagram in its place, unless it has been drawn already. */
const draw = async (holder: HTMLElement): Promise<void> => {
  const slot = slots.get(holder);
  if (!slot || slot.element) return;
  const element = document.createElement("div");
  element.className = "mariner";
  // A diagram may ask for a taller frame with `data-height`; the default is 400px.
  element.style.height = slot.pre.dataset.height ?? "400px";
  slot.pre.replaceWith(element);
  slot.element = element;
  holder.classList.add("is-live");
  const { parse, render } = await loadMariner();
  const source = slot.pre.textContent ?? "";
  const view = await render(source, element, { labels: true });
  if (view) {
    // Panned so the diagram's bulk sits in the middle of the frame, as in the picture.
    const pan = centringPan((await parse(source)).nodes);
    const camera = view.getViewState().camera;
    // A diagram may stand further back with `data-zoom`, a factor on the camera's fitted zoom.
    const zoom = slot.pre.dataset.zoom ? camera.zoom * Number(slot.pre.dataset.zoom) : camera.zoom;
    view.setCamera({ ...camera, zoom, panX: camera.panX + pan.panX, panY: camera.panY + pan.panY });
  }
  // An animated diagram stays drawn when it scrolls away, so that its animation keeps its place.
  const animated = slot.pre.dataset.animate !== undefined;
  if (view && slot.element === element && (animated || slot.visible)) {
    slot.view = view;
    if (animated && !reducedMotion()) slot.typing = startTyping(holder, view, parse, slot.visible);
  } else view?.dispose();
};

/** Whether the reader has asked for less motion: then an animated diagram is shown finished and still. */
const reducedMotion = (): boolean => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Takes a diagram away, and puts its picture back in its place. An animated diagram is only taken when
 * the page goes (`leaving`), not when it scrolls out of view: it stands still there instead.
 */
const take = (holder: HTMLElement, leaving = false): void => {
  const slot = slots.get(holder);
  if (!slot) return;
  slot.visible = false;
  if (slot.pre.dataset.animate !== undefined && !leaving) {
    slot.typing?.setVisible(false);
    return;
  }
  slot.typing?.stop();
  slot.typing = undefined;
  slot.view?.dispose();
  slot.view = undefined;
  if (slot.element?.isConnected) slot.element.replaceWith(slot.pre);
  slot.element = undefined;
  holder.classList.remove("is-live");
};

/** Starts the observer, once, for the diagrams on the page that is shown now. */
export const drawLive = (): void => {
  for (const holder of slots.keys()) take(holder, true);
  slots.clear();
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const holder = entry.target as HTMLElement;
        const slot = slots.get(holder);
        if (!slot) continue;
        slot.visible = entry.isIntersecting;
        slot.typing?.setVisible(entry.isIntersecting);
        if (entry.isIntersecting) void draw(holder);
        else take(holder);
      }
    },
    // A diagram is drawn a little before it reaches the reader, so that it is there when they arrive.
    { rootMargin: "300px 0px" },
  );
  observer.disconnect();
  for (const holder of document.querySelectorAll<HTMLElement>(".mariner-live")) {
    const pre = holder.querySelector<HTMLPreElement>("pre.mariner");
    if (!pre) continue;
    slots.set(holder, { holder, pre, visible: false });
    observer.observe(holder);
  }
};
