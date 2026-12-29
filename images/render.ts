/**
 * Draws a Source in the browser and returns its picture as a PNG data URL, or the
 * parse error. Driven by `build.ts`, which saves the pictures under `public/diagrams`.
 */
import { type MarinerMap, parse, registerIcons, render } from "mariner-js";
import type { Frame } from "../.vitepress/diagrams.ts";
import { frameMap, lookAt } from "../.vitepress/frame.ts";
import { sampleIcons } from "../.vitepress/icons.ts";
import type { Request } from "./build.ts";

registerIcons(sampleIcons);

const nextFrame = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));

const toDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

export type Picture = { png: string } | { error: string };

// A headless page reports itself hidden, which would stop the clock: report it as shown.
Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "visible" });
Object.defineProperty(document, "hidden", { configurable: true, get: () => false });

(window as unknown as { draw: (request: Request) => Promise<Picture> }).draw = async ({
  source,
  frame,
  framedBy,
  zoom,
  camera,
}) => {
  let map: MarinerMap;
  try {
    map = await parse(source);
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
  const element = document.createElement("div");
  element.style.width = `${frame.width}px`;
  element.style.height = `${frame.height}px`;
  // Pinned in view: the clock stops while a diagram is off screen or its page is hidden, and a headless page is both.
  element.style.position = "fixed";
  element.style.left = "0";
  element.style.top = "0";
  document.body.append(element);
  // Animated, so that traffic marks are drawn: they stay hidden until the clock has run. The clock
  // runs for a while first, so the picture shows the marks in motion rather than at their start.
  const view = await render(map, element, { animate: true, labels: true });
  // Framed as the live diagram is, which takes its place.
  const framing = frameMap(framedBy ? await parse(framedBy) : map, frame);
  if (view && framing) lookAt(view, element, { ...framing, zoom: zoom ?? framing.zoom });
  if (view && camera) view.setCamera({ ...view.getViewState().camera, ...camera });
  await new Promise((resolve) => setTimeout(resolve, 3000));
  await nextFrame();
  const blob = view ? await view.exportPng() : undefined;
  view?.dispose();
  element.remove();
  return blob ? { png: await toDataUrl(blob) } : { error: "the diagram could not be drawn" };
};

/**
 * Draws a diagram with levels and leaves it on screen, with its level switcher, for the tool to photograph: a picture
 * from `exportPng` has no switcher. The diagram is fitted to `room`, and sits `shift` px left of and above the middle,
 * clear of it.
 */
type Stage = (source: string, room?: Frame, shift?: readonly [number, number]) => Promise<void>;
(window as unknown as { stage: Stage }).stage = async (
  source,
  room = { width: 370, height: 290 },
  shift = [100, 30],
) => {
  document.body.style.margin = "0";
  document.body.innerHTML = "<style>button:not([data-mariner] button) { visibility: hidden }</style>";
  const element = document.createElement("div");
  element.style.cssText = "position:fixed;inset:0";
  document.body.append(element);
  const map = await parse(source);
  const view = await render(map, element, { animate: true, labels: true });
  const framing = frameMap(map, room);
  if (view && framing) {
    // Screen px to ground units: right is +x -y, down is +x +y.
    const right = shift[0] / (11.31 * framing.zoom);
    const down = shift[1] / (6.53 * framing.zoom);
    lookAt(view, element, { ...framing, x: framing.x + right + down, y: framing.y - right + down });
  }
  (window as unknown as { show: (level: number, layer: number) => Promise<void> }).show = async (level, layer) => {
    await view?.show(level, layer);
  };
};
