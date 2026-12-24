/** A renderer that draws a plan: the diagram from straight above, in SVG. */
import { type Camera, type ElementRef, getEntityType, type registerRenderer, richText, type Theme } from "mariner-js";

// The package does not export these two types, so they are read off the function that takes them.
type CreateRenderer = Parameters<typeof registerRenderer>[1];
type Renderer = ReturnType<CreateRenderer>;
type Shown = Parameters<Renderer["update"]>;

/** Screen px to a unit at zoom 1, as in the built-in renderers. */
const UNIT = 8;

export const createPlan: CreateRenderer = ({ labels = true } = {}) => {
  const make = (name: string, attributes: Record<string, string | number>) => {
    const made = document.createElementNS("http://www.w3.org/2000/svg", name);
    for (const [key, value] of Object.entries(attributes)) made.setAttribute(key, String(value));
    return made;
  };
  const svg = make("svg", { width: "100%", height: "100%", role: "img", "aria-label": "Plan of the diagram" });
  svg.style.cssText = "display:block;touch-action:none;user-select:none";
  const scene = make("g", {});
  svg.append(scene);

  let shown: Shown | undefined;
  let camera: Camera = { panX: 0, panY: 0, zoom: 1, yaw: 0 };

  // Events ------------------------------------------------------------------
  const listeners = new Map<string, Set<(payload: never) => void>>();
  const emit = (event: Parameters<Renderer["on"]>[0], payload: unknown) => {
    for (const listener of listeners.get(event) ?? []) listener(payload as never);
  };
  /** The node or link drawn at an element of the page, from the attributes `draw` puts on it. */
  const refAt = (at: Element | null): ElementRef | null => {
    const { kind, id } = at?.closest<SVGElement>("[data-id]")?.dataset ?? {};
    return id === undefined ? null : { kind: kind === "link" ? "link" : "node", id };
  };

  // Camera ------------------------------------------------------------------
  /** The spot on the ground in the middle of the view. Pan counts from the middle of the diagram. */
  const target = () => {
    const nodes = shown?.[0].nodes ?? [];
    const middle = (low: number[], high: number[]) => (low.length ? (Math.min(...low) + Math.max(...high)) / 2 : 0);
    return {
      x:
        camera.panX +
        middle(
          nodes.map((node) => node.position.x),
          nodes.map((node) => node.position.x + node.size.width),
        ),
      y:
        camera.panY +
        middle(
          nodes.map((node) => node.position.y),
          nodes.map((node) => node.position.y + node.size.depth),
        ),
    };
  };
  const aim = () => {
    const { x, y } = target();
    const { width, height } = svg.getBoundingClientRect();
    const scale = UNIT * camera.zoom;
    scene.setAttribute("transform", `translate(${width / 2} ${height / 2}) scale(${scale}) translate(${-x} ${-y})`);
  };
  const resized = new ResizeObserver(aim);
  /** The user moved the camera, so the view is told. `setCamera` is the view telling the renderer. */
  const moveCamera = (next: Camera) => {
    camera = next;
    aim();
    emit("camera", camera);
  };

  let drag: { x: number; y: number; from: Camera; moved: boolean } | undefined;
  svg.addEventListener("pointerdown", ({ clientX, clientY }) => {
    drag = { x: clientX, y: clientY, from: camera, moved: false };
  });
  svg.addEventListener("pointermove", ({ clientX, clientY, pointerId, buttons }) => {
    if (!drag || !buttons) return;
    const [dx, dy] = [clientX - drag.x, clientY - drag.y];
    // A hand is never quite still, so a click may wander a little.
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    drag.moved = true;
    svg.setPointerCapture(pointerId);
    const scale = UNIT * camera.zoom;
    moveCamera({ ...camera, panX: drag.from.panX - dx / scale, panY: drag.from.panY - dy / scale });
  });
  svg.addEventListener("wheel", (event) => {
    event.preventDefault();
    moveCamera({ ...camera, zoom: Math.min(64, Math.max(0.1, camera.zoom * Math.exp(-event.deltaY / 500))) });
  });
  svg.addEventListener("click", (event) => {
    if (drag?.moved) return;
    const opens = (event.target as Element).closest<SVGElement>("[data-opens]")?.dataset.opens;
    if (opens !== undefined) return emit("open", opens);
    emit(event.metaKey || event.ctrlKey ? "toggle" : "click", refAt(event.target as Element));
  });
  svg.addEventListener("dblclick", ({ target }) => emit("doubleClick", refAt(target as Element)));
  let hovered: string | undefined;
  svg.addEventListener("pointerover", ({ target }) => {
    const ref = refAt(target as Element);
    if (hovered !== (hovered = ref ? `${ref.kind} ${ref.id}` : undefined)) emit("hover", ref);
  });

  // Drawing -----------------------------------------------------------------
  /** A colour as written, which may be the name of one in the theme's palette, as CSS. */
  const css = (theme: Theme, colour: string) => theme.palette[colour] ?? colour;
  const select = (selection: ElementRef | null, group: readonly string[] = [], links: readonly string[] = []) => {
    for (const element of scene.querySelectorAll<SVGElement>("[data-id]")) {
      const { kind, id = "" } = element.dataset;
      const lit = (selection?.kind === kind && selection?.id === id) || (kind === "link" ? links : group).includes(id);
      element.style.filter = lit ? "drop-shadow(0 0 .4px orange) drop-shadow(0 0 .4px orange)" : "";
    }
  };
  const words = (label: string, theme: Theme, x: number, y: number, opens?: string) => {
    const text = make("text", { x, y, fill: theme.text, "font-size": 1.4, "text-anchor": "middle" });
    text.setAttribute("font-family", "sans-serif");
    if (opens !== undefined) {
      text.dataset.opens = opens;
      text.style.cssText = "cursor:pointer;text-decoration:underline";
    }
    // A label may hold Markdown or HTML. This keeps its words, and `textContent` can run nothing.
    text.textContent = richText(document, label.split("\n")[0]!, true).textContent;
    return text;
  };
  const draw = ([map, view, theme]: Shown) => {
    svg.style.background = view.backdrop?.colour ?? theme.background;
    scene.replaceChildren();
    // A platform comes before what stands on it, so drawing in order puts each on top of its home.
    for (const { id, type, label = id, look, position, size, colors, opacity = 1, childCount } of map.nodes) {
      const own = theme.roles[`${type}.body`] ?? theme.roles.body!;
      const node = make("g", { "data-kind": "node", "data-id": id, opacity });
      const fill = css(theme, colors?.body ?? getEntityType(type)?.colours?.body ?? own);
      const box = { x: position.x, y: position.y, width: size.width, height: size.depth, rx: 0.4 };
      node.append(make("rect", { ...box, fill, stroke: theme.outline, "stroke-width": 0.15 }));
      const name = childCount === undefined ? label : `${label} (${childCount})`;
      // A platform's name goes just inside it, clear of the links that arrive from above.
      const top = box.y + (getEntityType(type)?.platform && childCount === undefined ? 1.8 : -0.5);
      if (labels) node.append(words(name, theme, box.x + box.width / 2, top, look?.opens));
      scene.append(node);
    }
    for (const { id, path, label, color, style, line, thickness = 0.1, arrows, look } of map.links) {
      const stroke = css(theme, color ?? theme.roles.link ?? theme.outline);
      const link = make("g", { "data-kind": "link", "data-id": id });
      const points = path.map(({ x, y }) => `${x},${y}`).join(" ");
      const dashes = (line ?? style) === "dashed" ? "0.8 0.5" : "none";
      // The wide, clear line under it is what a pointer hits.
      link.append(make("polyline", { points, fill: "none", stroke: "transparent", "stroke-width": 1.5 }));
      const width = Math.max(thickness, 0.15);
      link.append(
        make("polyline", { points, fill: "none", stroke, "stroke-width": width, "stroke-dasharray": dashes }),
      );
      const [end, start] = [path.at(-1)!, path[0]!];
      if (arrows !== "none") link.append(make("circle", { cx: end.x, cy: end.y, r: 0.5, fill: stroke }));
      if (arrows === "both") link.append(make("circle", { cx: start.x, cy: start.y, r: 0.5, fill: stroke }));
      const [before, after] = [path[Math.ceil(path.length / 2) - 1]!, path[Math.floor(path.length / 2)]!];
      const middle = { x: (before.x + after.x) / 2, y: (before.y + after.y) / 2 };
      if (labels && label) link.append(words(label, theme, middle.x, middle.y - 0.4, look?.opens));
      scene.append(link);
    }
    select(view.selection, view.group, view.groupLinks);
    aim();
  };

  return {
    mount(element) {
      element.append(svg);
      resized.observe(svg);
    },
    update(...next) {
      shown = next;
      camera = next[1].camera;
      draw(next);
    },
    getCamera: () => camera,
    setCamera(next) {
      camera = next;
      aim();
    },
    setSelection: (selection, group, picked) => select(selection, group, picked?.groupLinks),
    // Nothing can be dragged in this one, so there is nothing to switch on.
    setEditable() {},
    locate(clientX, clientY) {
      const { left, top, width, height } = svg.getBoundingClientRect();
      if (!width) return undefined;
      const [{ x, y }, scale] = [target(), UNIT * camera.zoom];
      const ref = refAt(document.elementFromPoint(clientX, clientY));
      return {
        ...(ref && { [ref.kind]: ref.id }),
        x: x + (clientX - left - width / 2) / scale,
        y: y + (clientY - top - height / 2) / scale,
      };
    },
    project(x, y) {
      const { left, top, width, height } = svg.getBoundingClientRect();
      if (!width) return undefined;
      const [from, scale] = [target(), UNIT * camera.zoom];
      return { x: left + width / 2 + (x - from.x) * scale, y: top + height / 2 + (y - from.y) * scale };
    },
    async exportPng(options) {
      const { width, height } = svg.getBoundingClientRect();
      const copy = svg.cloneNode(true) as SVGElement;
      copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      copy.setAttribute("width", String(width));
      copy.setAttribute("height", String(height));
      const file = new Blob([new XMLSerializer().serializeToString(copy)], { type: "image/svg+xml" });
      if (options?.format === "svg") return file;
      const image = new Image();
      const url = URL.createObjectURL(file);
      try {
        image.src = url;
        await image.decode();
        const scale = options?.scale ?? devicePixelRatio;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
        const picture = await new Promise<Blob | null>((done) => canvas.toBlob(done));
        if (!picture) throw new Error("The browser could not make the picture");
        return picture;
      } finally {
        URL.revokeObjectURL(url);
      }
    },
    on(event, listener) {
      const heard = listeners.get(event) ?? new Set();
      listeners.set(event, heard.add(listener as (payload: never) => void));
      return () => void heard.delete(listener as (payload: never) => void);
    },
    dispose() {
      resized.disconnect();
      listeners.clear();
      svg.remove();
    },
  };
};
