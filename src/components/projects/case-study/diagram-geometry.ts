import type { ArchitectureEdge, ArchitectureNode } from "@/types";

/**
 * Turns node boxes into connection lines. Pure, so the server can draw a complete
 * diagram at a nominal size and the browser can redraw it at the real one.
 */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
export type Boxes = Readonly<Record<string, Box>>;
type Point = readonly [x: number, y: number];

export interface Route {
  key: string;
  from: string;
  to: string;
  d: string;
  /** Arrowhead position, and its turn in degrees (0 points right). */
  tip: { x: number; y: number; turn: number };
  /** Middle of the label. */
  label: { text: string; x: number; y: number; start?: boolean } | null;
}

/** Reading order: left to right, then top to bottom. */
export const inOrder = (nodes: readonly ArchitectureNode[]): ArchitectureNode[] => [...nodes].sort((a, b) => a.col - b.col || a.row - b.row);

const TIP = 13;
const LABEL_HEIGHT = 20;
const labelWidth = (text: string): number => text.length * 9 + 6;
const n = (v: number): number => Math.round(v * 10) / 10;
export const edgeKey = (e: ArchitectureEdge): string => `${e.from}>${e.to}`;

/** Right-angled line with rounded corners. */
function trace(points: readonly Point[], radius: number): string {
  let d = `M${n(points[0]![0])} ${n(points[0]![1])}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [ax, ay] = points[i - 1]!;
    const [x, y] = points[i]!;
    const [bx, by] = points[i + 1]!;
    const before = Math.hypot(x - ax, y - ay);
    const after = Math.hypot(bx - x, by - y);
    if (before < 0.5 || after < 0.5) continue;
    const r = Math.min(radius, before / 2, after / 2);
    d += `L${n(x - ((x - ax) / before) * r)} ${n(y - ((y - ay) / before) * r)}Q${n(x)} ${n(y)} ${n(x + ((bx - x) / after) * r)} ${n(y + ((by - y) / after) * r)}`;
  }
  const last = points[points.length - 1]!;
  return `${d}L${n(last[0])} ${n(last[1])}`;
}

/** Stops the line at the back of the arrowhead. */
function finish(points: Point[]): { points: Point[]; tip: Route["tip"] } {
  const [x, y] = points[points.length - 1]!;
  const [px, py] = points[points.length - 2]!;
  const length = Math.hypot(x - px, y - py) || 1;
  const ux = (x - px) / length;
  const uy = (y - py) / length;
  return {
    points: [...points.slice(0, -1), [x - ux * TIP * 0.8, y - uy * TIP * 0.8]],
    tip: { x: n(x), y: n(y), turn: Math.round((Math.atan2(uy, ux) * 180) / Math.PI) },
  };
}

const hits = (a: Box, b: Box, pad: number): boolean => a.x < b.x + b.w + pad && a.x + a.w + pad > b.x && a.y < b.y + b.h + pad && a.y + a.h + pad > b.y;
const segments = (points: readonly Point[]): Box[] =>
  points.slice(1).map(([x, y], i) => {
    const [px, py] = points[i]!;
    return { x: Math.min(x, px), y: Math.min(y, py), w: Math.abs(x - px), h: Math.abs(y - py) };
  });

/** Nodes on their own grid. Lines leave by the side that faces the target and turn in the space between columns. */
export function wideRoutes(nodes: readonly ArchitectureNode[], edges: readonly ArchitectureEdge[], boxes: Boxes, width: number): Route[] {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const drawn = edges.flatMap((edge) => {
    const from = byId.get(edge.from);
    const to = byId.get(edge.to);
    const a = boxes[edge.from];
    const b = boxes[edge.to];
    if (!from || !to || !a || !b) return [];
    const ay = a.y + a.h / 2;
    const by = b.y + b.h / 2;
    let path: Point[];
    if (from.col === to.col) {
      const down = to.row > from.row;
      path = [
        [a.x + a.w / 2, down ? a.y + a.h : a.y],
        [b.x + b.w / 2, down ? b.y : b.y + b.h],
      ];
    } else {
      const right = to.col > from.col;
      const start = right ? a.x + a.w : a.x;
      const end = right ? b.x : b.x + b.w;
      if (from.row === to.row) path = [[start, ay], [end, by]];
      else {
        // Turn straight after the source, unless something stands in the way on the target's row.
        const step = right ? 1 : -1;
        const blocked = nodes.some((o) => o.row === to.row && (o.col - from.col) * step > 0 && (to.col - o.col) * step > 0);
        const gap = Math.abs((b.x - a.x) / (to.col - from.col)) - a.w;
        const turn = blocked ? end - (step * gap) / 2 : start + (step * gap) / 2;
        path = [[start, ay], [turn, ay], [turn, by], [end, by]];
      }
    }
    return [{ edge, path }];
  });

  const placed: Box[] = [];
  return drawn.map(({ edge, path }, i) => {
    const { points, tip } = finish(path);
    let label: Route["label"] = null;
    if (edge.label) {
      const w = labelWidth(edge.label);
      const own = segments(path).sort((p, q) => q.w - p.w);
      const spots: Point[] = [];
      for (const s of own) {
        if (s.w > 1) spots.push([s.x + s.w / 2, s.y - 14], [s.x + s.w / 2, s.y + 16]);
        else {
          const mids = [0.5, 0.35, 0.65, 0.2, 0.8].map((t) => s.y + s.h * t);
          for (const y of mids) spots.push([s.x + w / 2 + 8, y], [s.x - w / 2 - 8, y]);
        }
      }
      const lines = drawn.flatMap((other, j) => (j === i ? own : segments(other.path)));
      const clear = ([x, y]: Point): boolean => {
        const box = { x: x - w / 2, y: y - LABEL_HEIGHT / 2, w, h: LABEL_HEIGHT };
        return box.x >= 0 && box.x + w <= width && !Object.values(boxes).some((o) => hits(box, o, 3)) && !lines.some((o) => hits(box, o, 2)) && !placed.some((o) => hits(box, o, 4));
      };
      const spot = spots.find(clear);
      if (spot) {
        placed.push({ x: spot[0] - w / 2, y: spot[1] - LABEL_HEIGHT / 2, w, h: LABEL_HEIGHT });
        label = { text: edge.label, x: n(spot[0]), y: n(spot[1]) };
      }
    }
    return { key: edgeKey(edge), from: edge.from, to: edge.to, d: trace(points, 16), tip, label };
  });
}

/** Nodes in one column. Lines run down a rail on the left: lanes keep unrelated lines apart. */
export function tallRoutes(nodes: readonly ArchitectureNode[], edges: readonly ArchitectureEdge[], boxes: Boxes): Route[] {
  const order = new Map(inOrder(nodes).map((node, i) => [node.id, i]));
  const sent = (id: string) => edges.filter((e) => e.from === id);
  // Senders that all answer to one node share a lane that ends there. Any other sender gets its own.
  const laneKey = (e: ArchitectureEdge): string => (sent(e.from).length === 1 && edges.filter((o) => o.to === e.to && sent(o.from).length === 1).length > 1 ? `to ${e.to}` : `from ${e.from}`);
  const runs = [...new Set(edges.map(laneKey))]
    .map((id) => {
      const rows = edges.filter((e) => laneKey(e) === id).flatMap((e) => [order.get(e.from) ?? 0, order.get(e.to) ?? 0]);
      return { id, top: Math.min(...rows), bottom: Math.max(...rows) };
    })
    .sort((a, b) => a.bottom - a.top - (b.bottom - b.top) || a.top - b.top);
  const lanes: Array<typeof runs> = [];
  const laneOf = new Map<string, number>();
  for (const run of runs) {
    let lane = lanes.findIndex((used) => used.every((u) => run.bottom <= u.top || run.top >= u.bottom));
    if (lane < 0) lane = lanes.push([]) - 1;
    lanes[lane]!.push(run);
    laneOf.set(run.id, lane);
  }
  return edges.flatMap((edge) => {
    const a = boxes[edge.from];
    const b = boxes[edge.to];
    if (!a || !b) return [];
    const spread = lanes.length > 1 ? Math.min(16, (b.x - 26) / (lanes.length - 1)) : 0;
    const x = b.x - 24 - (laneOf.get(laneKey(edge)) ?? 0) * spread;
    const down = (order.get(edge.to) ?? 0) > (order.get(edge.from) ?? 0);
    const ay = a.y + a.h * (down ? 0.72 : 0.28);
    const by = b.y + b.h * (down ? 0.32 : 0.68);
    const { points, tip } = finish([[a.x, ay], [x, ay], [x, by], [b.x, by]]);
    const label = edge.label ? { text: edge.label, x: b.x, y: n(b.y - 14), start: true } : null;
    return [{ key: edgeKey(edge), from: edge.from, to: edge.to, d: trace(points, 12), tip, label }];
  });
}

/** Sizes used for the server HTML, before anything can be measured. */
export const NOMINAL = { wide: 1310, tall: 335, wideRow: 156, wideRowGap: 44, tallRow: 112, tallRowGap: 40, rail: 64 } as const;
/** Space between columns as a share of the width. The stylesheet uses the same figures. */
export const columnGap = (cols: number): number => (cols > 4 ? 0.06 : 0.085);

export function nominalWide(nodes: readonly ArchitectureNode[]): { boxes: Boxes; width: number; height: number } {
  const cols = Math.max(...nodes.map((o) => o.col)) + 1;
  const rows = Math.max(...nodes.map((o) => o.row)) + 1;
  const width = NOMINAL.wide;
  const gap = width * columnGap(cols);
  const w = (width - gap * (cols - 1)) / cols;
  const h = NOMINAL.wideRow;
  const boxes = Object.fromEntries(nodes.map((o) => [o.id, { x: o.col * (w + gap), y: o.row * (h + NOMINAL.wideRowGap), w, h }]));
  return { boxes, width, height: rows * h + (rows - 1) * NOMINAL.wideRowGap };
}

export function nominalTall(nodes: readonly ArchitectureNode[]): { boxes: Boxes; width: number; height: number } {
  const h = NOMINAL.tallRow;
  const step = h + NOMINAL.tallRowGap;
  const boxes = Object.fromEntries(inOrder(nodes).map((o, i) => [o.id, { x: NOMINAL.rail, y: i * step, w: NOMINAL.tall - NOMINAL.rail, h }]));
  return { boxes, width: NOMINAL.tall, height: nodes.length * step - NOMINAL.tallRowGap };
}
