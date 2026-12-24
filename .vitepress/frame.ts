/**
 * Fits a whole diagram in its frame: its objects, its links' routes and its labels. The live diagrams use it, so that
 * all of a diagram is visible, centred, and as large as is sensible.
 */
import { getEntityType, isWordsType, type LabelLook, type MapNode, type MarinerMap, type View } from "mariner-js";

/** How much of the frame the diagram fills, in the tighter direction. */
const FILL = 0.85;
/** The closest the camera comes: to an object on its own, and to anything more. */
const LONE_ZOOM = 2;
const MAX_ZOOM = 4;
/** The furthest back the camera can stand. */
const MIN_ZOOM = 0.1;

/** How far the `tech` renderer's shadows, the only ones that fall well clear, go along each axis for each unit of height. */
const TECH_SHADOW = 0.35;

/** Mariner's own geometry: px per unit at zoom 1, and the pitch of the view a diagram starts with. */
const UNIT_PX = 8;
const PITCH = Math.atan(Math.SQRT1_2);

/**
 * How the `standard` renderer draws objects, as width, depth and height, where it isn't the type's own size. Mariner
 * doesn't export it. The footprints are from `packages/renderer-iso-styles/src/styles/standard/index.ts` at mariner-js
 * 0.4.2. The heights are as measured on screen, since few models reach the top corners of their box. After an upgrade
 * that changes them, `pnpm check:diagrams` finds diagrams off centre.
 */
const STANDARD_SIZES: Readonly<Record<string, readonly [number, number, number]>> = {
  server: [7, 6, 8.5],
  vm: [8, 8, 6],
  container: [10, 5, 5.5],
  function: [10, 3, 9.5],
  database: [9, 9, 8.5],
  cache: [10, 8, 6],
  bucket: [10, 10, 8],
  queue: [14, 5, 5],
  firewall: [11, 3, 8.5],
  router: [10, 8, 3.5],
  switch: [14, 8, 3.5],
  gateway: [10, 4, 8],
  dns: [12, 3, 9.5],
  cdn: [13, 13, 4.5],
  cloud: [16, 4, 6.5],
  user: [10, 6, 9],
  client: [10, 8, 9],
  phone: [6, 2, 8.5],
  nas: [11, 9, 5.5],
  "wifi-hotspot": [7, 7, 4],
  camera: [9, 9, 4],
  tv: [11, 3, 6],
  tablet: [11, 3, 5.5],
  lightbulb: [6, 6, 3.5],
  "power-strip": [11, 4, 1.5],
  speaker: [7, 7, 5],
  modem: [10, 7, 4.5],
  "access-point": [11, 9, 3],
  "patch-panel": [11, 4, 1],
  ups: [9, 9, 5.5],
  printer: [11, 9, 7],
  "cell-tower": [11, 9, 7.5],
  "satellite-dish": [11, 9, 5.5],
  "desk-phone": [11, 9, 2.5],
  "iot-hub": [9, 9, 0.5],
  "games-console": [11, 9, 5],
  "printer-3d": [11, 9, 8],
  "laser-cutter": [11, 9, 5],
  vpn: [11, 9, 6],
  proxy: [11, 9, 6.5],
  tunnel: [11, 9, 4],
  sphere: [7, 7, 4.5],
  triangle: [9, 4, 5],
  diamond: [7, 7, 5.5],
  torus: [10, 10, 0],
  cylinder: [7, 7, 6],
  tube: [7, 7, 6],
  cone: [7, 7, 4.5],
  pyramid: [9, 9, 1.5],
};

/** Objects with a round footprint. */
const ROUND = new Set(["database", "cylinder", "tube", "cone", "sphere"]);

/** Where a label goes, and which gives way in a crowd: the later here, the sooner. */
const [OVER, UNDER, ON_PLATFORM, ON_LINK] = [0, 1, 2, 3];

/** A node's box as it is drawn, in units: `x` and `y` on the ground, `z` up. */
type Box = Pick<MapNode, "position" | "size">;

/** The box the `standard` renderer draws an object in: its own size for the type, still centred where the Map has it. */
const standardBox = ({ type, position, size, rotate }: MapNode): Box => {
  const own = getEntityType(type)?.size;
  const drawn = STANDARD_SIZES[type];
  if (!own || !drawn) return { position, size };
  const turned = rotate === 90 || rotate === 270;
  const [width, depth, height] = drawn;
  const next = {
    width: Math.round((size.width * (turned ? depth : width)) / (turned ? own.depth : own.width)),
    depth: Math.round((size.depth * (turned ? width : depth)) / (turned ? own.width : own.depth)),
    height: (size.height * height) / own.height,
  };
  return {
    size: next,
    position: {
      ...position,
      x: position.x + Math.floor((size.width - next.width) / 2),
      y: position.y + Math.floor((size.depth - next.depth) / 2),
    },
  };
};

/** The block that stands in for a collapsed platform, in the middle of where it was. */
const collapsedBox = ({ position, size }: MapNode): Box => {
  const [width, depth] = [Math.min(4, size.width), Math.min(4, size.depth)];
  return {
    size: { width, depth, height: 3 },
    position: {
      ...position,
      x: position.x + Math.floor((size.width - width) / 2),
      y: position.y + Math.floor((size.depth - depth) / 2),
    },
  };
};

/** Something on screen, from where the Map counts from: `x` and `y` in units, which grow with the zoom, then px, which don't. */
interface Extent {
  readonly x: number;
  readonly y: number;
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

/** A point of the scene on screen, right and down, in units. */
const project = (x: number, y: number, z: number) => ({
  x: (x - y) * Math.SQRT1_2,
  y: (x + y) * Math.SQRT1_2 * Math.sin(PITCH) - z * Math.cos(PITCH),
});

/** The spot on the ground that `project` puts there. */
const groundAt = (x: number, y: number) => {
  const [apart, along] = [x / Math.SQRT1_2, y / Math.SQRT1_2 / Math.sin(PITCH)];
  return { x: (along + apart) / 2, y: (along - apart) / 2 };
};

/** A view of a diagram: the spot of the Map's ground in the middle of the frame, and the zoom. */
export interface Framing {
  readonly x: number;
  readonly y: number;
  readonly zoom: number;
}

/**
 * Points the camera as `framing` says. A camera's pan counts from the middle of whatever is drawn, so the same framing
 * needs another camera when the Map changes: call this again after `setMap` to keep the view still.
 */
export const lookAt = (view: View, element: HTMLElement, { x, y, zoom }: Framing): void => {
  view.setCamera({ panX: 0, panY: 0, zoom, yaw: 0 });
  const at = view.project(x, y);
  if (!at) return;
  const frame = element.getBoundingClientRect();
  const scale = UNIT_PX * zoom;
  const pan = groundAt((at.x - frame.left - frame.width / 2) / scale, (at.y - frame.top - frame.height / 2) / scale);
  view.setCamera({ panX: pan.x, panY: pan.y, zoom, yaw: 0 });
};

type Px = { readonly x: number; readonly y: number };

/** Draws another Map and leaves the camera where it is over the ground, wherever the reader has put it. */
export const setMapStill = (view: View, map: MarinerMap): void => {
  const before = view.project(0, 0);
  view.setMap(map);
  const [at, east, south] = [view.project(0, 0), view.project(1, 0), view.project(0, 1)];
  if (!before || !at || !east || !south) return;
  // How far the ground has slid on screen, then in units along each of its axes.
  const [a, b, slid] = [east, south, before].map(({ x, y }) => ({ x: x - at.x, y: y - at.y })) as [Px, Px, Px];
  const area = a.x * b.y - a.y * b.x;
  if (!area) return;
  const camera = view.getViewState().camera;
  view.setCamera({
    ...camera,
    panX: camera.panX - (slid.x * b.y - slid.y * b.x) / area,
    panY: camera.panY - (a.x * slid.y - a.y * slid.x) / area,
  });
};

/** A label's size in px, near enough: its text is measured by its length, as it is set in one line per line of text. */
const labelSize = (text: string, look: LabelLook, standard: boolean) => {
  const px = look.size ?? (standard ? 12 : 11);
  /** How wide a letter is, on average, to its height. */
  const letter = { pixel: 0.64, mono: 0.6 }[look.font ?? (standard ? "sans" : "pixel")] ?? 0.54;
  const lines = text
    .replace(/<[^>]*>|\*+|`/g, "")
    .trim()
    .split("\n");
  const [top = 1, right = 4, bottom = top, left = right] = look.padding ?? [];
  return {
    width: Math.max(...lines.map((line) => line.length)) * px * letter + left + right,
    height: lines.length * Math.round(px * 1.3) + top + bottom,
  };
};

/**
 * How to show the whole of `map` in a frame of this many px. Nothing for a diagram with a camera saved in its Header,
 * which wins, or with nothing in it.
 */
export const frameMap = (
  map: MarinerMap,
  frame: { readonly width: number; readonly height: number },
): Framing | undefined => {
  if (map.header?.camera) return undefined;
  const renderer = map.header?.renderer ?? "standard";
  const standard = renderer === "standard";

  const byId = new Map(map.nodes.map((node) => [node.id, node]));
  const platforms = new Set(map.nodes.map((node) => node.parent));
  const isClosed = (node: MapNode): boolean => Boolean(node.collapsed && platforms.has(node.id));
  /** Whether a node is inside a collapsed platform, and so not drawn. */
  const isHidden = (node: MapNode): boolean => {
    const parent = node.parent === undefined ? undefined : byId.get(node.parent);
    return parent !== undefined && (isClosed(parent) || isHidden(parent));
  };
  const shown = map.nodes
    .filter((node) => !isHidden(node))
    .map((node) => {
      const isPlatform = platforms.has(node.id) || Boolean(getEntityType(node.type)?.platform);
      const box = isClosed(node) ? collapsedBox(node) : standard && !isPlatform ? standardBox(node) : node;
      return { node, box, isPlatform };
    });

  const extents: Extent[] = [];
  /**
   * Where two overlap, Mariner shows the one of lower `rank`, or the first. One with a `drop` may go that many px lower
   * instead.
   */
  const labels: (Extent & { readonly rank: number; readonly drop: number })[] = [];
  const addPoint = (x: number, y: number, z: number) =>
    extents.push({ ...project(x, y, z), left: 0, right: 0, top: 0, bottom: 0 });
  /** A label's box: the point it hangs from, and how far left of and above it the box starts, in its widths and heights. */
  const addLabel = (
    at: { x: number; y: number },
    text: string,
    own: LabelLook | undefined,
    [across, down]: readonly [number, number],
    rank: number,
  ) => {
    const look = { ...map.header?.look, ...own };
    const { width, height } = labelSize(text, look, standard);
    const [dx, dy] = look.offset ?? [0, 0];
    const [left, top] = [across * width + dx, down * height + dy];
    const drop = rank === UNDER ? 1.1 * height : 0;
    labels.push({ ...at, left, right: left + width, top, bottom: top + height, rank, drop });
  };

  for (const { node, box, isPlatform } of shown) {
    const { x, y, z } = box.position;
    const { width, depth, height } = box.size;
    // Text lies on the ground from the box's back corner, and is its own label. Its px are those of zoom 1.
    if (!isPlatform && isWordsType(getEntityType(node.type))) {
      const look = { ...map.header?.look, ...node.look };
      const words = labelSize(node.label ?? node.id, look, standard);
      const isWhole = node.rotate !== undefined || look.background !== undefined || words.width > width * UNIT_PX;
      const [right, front] = isWhole ? [width, depth] : [words.width / UNIT_PX, words.height / UNIT_PX];
      for (const across of [x, x + right])
        for (const along of [y, y + Math.min(front, depth)]) addPoint(across, along, z);
      continue;
    }
    // A round object doesn't reach the corners at its sides.
    const inset = ROUND.has(node.type) && !isPlatform && !isClosed(node) ? (1 - Math.SQRT1_2) / 2 : 0;
    const [dx, dy] = [width * inset, depth * inset];
    addPoint(x, y, z + height);
    addPoint(x + dx, y + depth - dy, z + height);
    addPoint(x + width - dx, y + dy, z + height);
    addPoint(x + width - dx, y + depth - dy, z);
    if (renderer === "tech" && !isPlatform) addPoint(x + width + height * TECH_SHADOW, y - height * TECH_SHADOW, z);
    const text = node.label ?? node.id;
    const top = z + height;
    const side = node.look?.position ?? map.header?.look?.position;
    if (side) {
      // Against that side of the object as it is on screen.
      const [far, near] = [project(x, y, top), project(x + width, y + depth, z)];
      const [left, right] = [project(x, y + depth, z).x, project(x + width, y, z).x];
      const centre = { x: (left + right) / 2, y: (far.y + near.y) / 2 };
      const [at, spot] = (
        {
          top: [{ ...centre, y: far.y }, [-0.5, -1]],
          bottom: [{ ...centre, y: near.y }, [-0.5, 0]],
          left: [{ ...centre, x: left }, [-1, -0.5]],
          right: [{ ...centre, x: right }, [0, -0.5]],
          center: [centre, [-0.5, -0.5]],
        } as const
      )[side];
      addLabel(at, text, node.look, spot, OVER);
    } else if (platforms.has(node.id) && !isClosed(node)) {
      // On the middle of whichever of the two edges facing the reader is the longer.
      const at = width >= depth ? { x: x + width / 2, y: y + depth } : { x: x + width, y: y + depth / 2 };
      addLabel(project(at.x, at.y, top), text, node.look, [-0.5, -0.5], ON_PLATFORM);
    } else if (standard) {
      // Under its footprint: just past the near edge, below the footprint's middle.
      const near = Math.min(width, depth) / 2;
      const at = project(x + width / 2 + near, y + depth / 2 + near, z);
      addLabel(at, text, node.look, [-0.5, 0.05], UNDER);
    } else addLabel(project(x + width / 2, y + depth / 2, top), text, node.look, [-0.5, -1], OVER);
  }

  // shortcut: a link into a collapsed platform is left out, as its route is drawn afresh; route it if one ever sticks out.
  const isDrawn = (id: string | undefined): boolean => {
    const node = id === undefined ? undefined : byId.get(id);
    return !node || !(isHidden(node) || isClosed(node));
  };
  for (const { path, label, look, from, to } of map.links.filter((link) => isDrawn(link.from) && isDrawn(link.to))) {
    // A line and its arrowheads are up to a unit either side of the route.
    for (const { x, y, z } of path)
      for (const across of [-1, 1]) for (const along of [-1, 1]) addPoint(x + across, y + along, z);
    if (label === undefined) continue;
    // Halfway along the route, over the line.
    let left =
      path.slice(1).reduce((sum, { x, y, z }, i) => {
        const before = path[i]!;
        return sum + Math.abs(x - before.x) + Math.abs(y - before.y) + Math.abs(z - before.z);
      }, 0) / 2;
    for (let i = 1; i < path.length; i++) {
      const [a, b] = [path[i - 1]!, path[i]!];
      const length = Math.abs(b.x - a.x) + Math.abs(b.y - a.y) + Math.abs(b.z - a.z);
      if (left <= length && length > 0) {
        const part = left / length;
        const at = project(a.x + (b.x - a.x) * part, a.y + (b.y - a.y) * part, a.z + (b.z - a.z) * part + 0.5);
        addLabel(at, label, look, [-0.5, -1], ON_LINK);
        break;
      }
      left -= length;
    }
  }

  if (!extents.length) return undefined;
  labels.sort((a, b) => a.rank - b.rank);

  /** The box round everything at this zoom, in px from where the Map counts from. */
  const around = (zoom: number) => {
    const scale = UNIT_PX * zoom;
    const boxOf = ({ x, y, left, right, top, bottom }: Extent) => ({
      left: x * scale + left,
      right: x * scale + right,
      top: y * scale + top,
      bottom: y * scale + bottom,
    });
    const placed: ReturnType<typeof boxOf>[] = [];
    for (const label of labels) {
      const box = boxOf(label);
      const lower = { ...box, top: box.top + label.drop, bottom: box.bottom + label.drop };
      const free = [box, lower].find((spot) =>
        placed.every(
          (other) =>
            spot.left >= other.right ||
            other.left >= spot.right ||
            spot.top >= other.bottom ||
            other.top >= spot.bottom,
        ),
      );
      if (free) placed.push(free);
    }
    const all = [...extents.map(boxOf), ...placed];
    return {
      left: Math.min(...all.map((box) => box.left)),
      right: Math.max(...all.map((box) => box.right)),
      top: Math.min(...all.map((box) => box.top)),
      bottom: Math.max(...all.map((box) => box.bottom)),
    };
  };
  const fits = (zoom: number): boolean => {
    const { left, right, top, bottom } = around(zoom);
    return right - left <= FILL * frame.width && bottom - top <= FILL * frame.height;
  };
  // Labels keep their size at any zoom, so the scene and they don't grow together: search for the largest that fits.
  let [low, high] = [MIN_ZOOM, shown.length + map.links.length > 1 ? MAX_ZOOM : LONE_ZOOM];
  if (fits(high)) low = high;
  while (high - low > 0.001) {
    const zoom = (low + high) / 2;
    if (fits(zoom)) low = zoom;
    else high = zoom;
  }
  const { left, right, top, bottom } = around(low);
  const scale = UNIT_PX * low;
  return { ...groundAt((left + right) / 2 / scale, (top + bottom) / 2 / scale), zoom: low };
};
