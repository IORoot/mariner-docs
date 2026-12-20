/**
 * Draws each Source in the browser and returns its picture as a PNG data URL, or the
 * parse error. Driven by `build.ts`, which saves the pictures under `public/diagrams`.
 */
import { parse, registerIcons, render } from "mariner-js";
import { centringPan } from "../.vitepress/centre.ts";
import { sampleIcons } from "../.vitepress/icons.ts";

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

/**
 * The zoom that frames a diagram in the picture. Measured from the probe diagrams: at zoom 1
 * a diagram is about 0.75 x 8 px per unit of its width plus depth, and 0.45 x 8 px per unit of
 * that plus 8 px per unit of height.
 */
/** How far a large picture is zoomed out from the fit: 0.85 shows each object 15% smaller. */
const LARGE_ZOOM_OUT = 0.85;

const zoomToFit = (
  map: {
    nodes: readonly {
      position: { x: number; y: number; z: number };
      size: { width: number; depth: number; height: number };
    }[];
  },
  frame: { width: number; height: number },
): number => {
  const xs = map.nodes.flatMap((n) => [n.position.x, n.position.x + n.size.width]);
  const ys = map.nodes.flatMap((n) => [n.position.y, n.position.y + n.size.depth]);
  const tall = Math.max(0, ...map.nodes.map((n) => n.position.z + n.size.height));
  const span =
    (xs.length ? Math.max(...xs) - Math.min(...xs) : 0) + (ys.length ? Math.max(...ys) - Math.min(...ys) : 0);
  const width = Math.max(span, 1) * 8 * 0.75;
  const height = Math.max(span, 1) * 8 * 0.45 + tall * 8 + 8;
  // The 640 x 400 frame keeps a margin of 12.5% across and 15% down; a larger frame keeps the same margins.
  const most = frame.width > 640 ? 8 : 4;
  return Math.min(most, Math.max(0.5, Math.min((frame.width * 0.875) / width, (frame.height * 0.85) / height)));
};

export type Picture = { png: string } | { error: string };

/** One picture to draw: its Source, and whether it is the large size (1280 x 800) rather than 640 x 400. */
export interface PictureRequest {
  readonly source: string;
  readonly large: boolean;
}

(window as unknown as { renderAll: (requests: PictureRequest[]) => Promise<Picture[]> }).renderAll = async (
  requests,
) => {
  const results: Picture[] = [];
  // A headless page reports itself hidden, which would stop the clock: report it as shown.
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "visible" });
  Object.defineProperty(document, "hidden", { configurable: true, get: () => false });
  for (const { source, large } of requests) {
    try {
      await parse(source);
    } catch (error) {
      results.push({ error: error instanceof Error ? error.message : String(error) });
      continue;
    }
    const frame = large ? { width: 1280, height: 800 } : { width: 640, height: 400 };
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
    const view = await render(source, element, { animate: true, labels: true });
    // A large picture stands further back, so that its objects have room round them.
    const map = await parse(source);
    const zoom = zoomToFit(map, frame) * (large ? LARGE_ZOOM_OUT : 1);
    // Panned so the diagram's bulk, not its ground, sits in the middle of the picture.
    const pan = centringPan(map.nodes);
    if (view) {
      const camera = view.getViewState().camera;
      view.setCamera({ ...camera, zoom, panX: camera.panX + pan.panX, panY: camera.panY + pan.panY });
    }
    await new Promise((resolve) => setTimeout(resolve, 3000));
    await nextFrame();
    const blob = view ? await view.exportPng() : undefined;
    view?.dispose();
    element.remove();
    results.push(blob ? { png: await toDataUrl(blob) } : { error: "the diagram could not be drawn" });
  }
  return results;
};
