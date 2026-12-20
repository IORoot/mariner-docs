/**
 * Draws each Source in the browser and returns its picture as a PNG data URL, or the
 * parse error. Driven by `build.ts`, which saves the pictures under `public/diagrams`.
 */
import { parse, registerIcons, render } from "mariner";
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
const zoomToFit = (map: {
  nodes: readonly {
    position: { x: number; y: number; z: number };
    size: { width: number; depth: number; height: number };
  }[];
}): number => {
  const xs = map.nodes.flatMap((n) => [n.position.x, n.position.x + n.size.width]);
  const ys = map.nodes.flatMap((n) => [n.position.y, n.position.y + n.size.depth]);
  const tall = Math.max(0, ...map.nodes.map((n) => n.position.z + n.size.height));
  const span =
    (xs.length ? Math.max(...xs) - Math.min(...xs) : 0) + (ys.length ? Math.max(...ys) - Math.min(...ys) : 0);
  const width = Math.max(span, 1) * 8 * 0.75;
  const height = Math.max(span, 1) * 8 * 0.45 + tall * 8 + 8;
  return Math.min(4, Math.max(0.5, Math.min(560 / width, 340 / height)));
};

export type Picture = { png: string } | { error: string };

(window as unknown as { renderAll: (sources: string[]) => Promise<Picture[]> }).renderAll = async (sources) => {
  const results: Picture[] = [];
  for (const source of sources) {
    try {
      await parse(source);
    } catch (error) {
      results.push({ error: error instanceof Error ? error.message : String(error) });
      continue;
    }
    const element = document.createElement("div");
    element.style.width = "640px";
    element.style.height = "400px";
    document.body.append(element);
    const view = await render(source, element, { animate: false, labels: true });
    if (view) view.setCamera({ ...view.getViewState().camera, zoom: zoomToFit(await parse(source)) });
    await nextFrame();
    const blob = view ? await view.exportPng() : undefined;
    view?.dispose();
    element.remove();
    results.push(blob ? { png: await toDataUrl(blob) } : { error: "the diagram could not be drawn" });
  }
  return results;
};
