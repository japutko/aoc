import { readInput } from '../../../utils/readInput';
import { findACorner, Graph, instructionsToGrid as instructionsToGraph } from '../1/solution';

const GRID_SHIFT = {
  1: { x: 47, y: 30 },
  2: { x: 29, y: 59 },
  3: { x: 56, y: 35 },
};

type Coordinates = { x: number; y: number };
type Grid = Map<number, Coordinates>;

export const mapDistancesFrom = (start: number, graph: Graph): Map<number, number> => {
  const dist = new Map<number, number>([[start, 0]]);
  const queue: number[] = [start];
  for (let i = 0; i < queue.length; i++) {
    const current = queue[i];
    for (const nb of graph.get(current) || []) {
      if (!dist.has(nb)) {
        dist.set(nb, dist.get(current)! + 1);
        queue.push(nb);
      }
    }
  }
  return dist;
}

export const buildGrid = (graph: Graph): Grid => {
  const corner = findACorner(graph);
  const distances = mapDistancesFrom(corner, graph);
  const edgeLength = Math.sqrt(graph.size) - 1;

  let corner2: number | undefined;
  for (const [node, neighbors] of graph.entries()) {
    if (neighbors.size === 2 && distances.get(node) === edgeLength) {
      corner2 = node;
    }
  }

  if (!corner2) throw new Error('No second corner found');

  const distances2 = mapDistancesFrom(corner2, graph);

  const grid = new Map<number, Coordinates>();
  for (const node of graph.keys()) {
    const da = distances.get(node)!;
    const db = distances2.get(node)!;
    const col = (da - db + edgeLength) / 2;
    const row = da - col;
    grid.set(node, { x: col, y: row });
  }
  return grid;
}

export const alignGridToShif = (grid: Grid, shift: Coordinates): Grid => {
  const aligned = new Map<number, Coordinates>();
  for (const [node, pos] of grid.entries()) {
    aligned.set(node, { x: pos.x + shift.x, y: pos.y + shift.y });
  }
  return aligned;
}

type Matrix = [a: number, b: number, c: number, d: number];
type Transform = { rotation: 0 | 90 | 180 | 270; flip: boolean; translate: Coordinates };

// rotation counter-clockwise (y up); flipped = mirror y -> -y first, then rotate
const ORIENTATIONS: { rotation: 0 | 90 | 180 | 270; flip: boolean; m: Matrix }[] = [
  { rotation: 0, flip: false, m: [1, 0, 0, 1] },
  { rotation: 90, flip: false, m: [0, -1, 1, 0] },
  { rotation: 180, flip: false, m: [-1, 0, 0, -1] },
  { rotation: 270, flip: false, m: [0, 1, -1, 0] },
  { rotation: 0, flip: true, m: [1, 0, 0, -1] },
  { rotation: 90, flip: true, m: [0, 1, 1, 0] },
  { rotation: 180, flip: true, m: [-1, 0, 0, 1] },
  { rotation: 270, flip: true, m: [0, -1, -1, 0] },
];

const applyMatrix = ([a, b, c, d]: Matrix, p: Coordinates): Coordinates => ({ x: a * p.x + b * p.y, y: c * p.x + d * p.y });

export const solveGridTransform = (P: Coordinates[], Q: Coordinates[]): Transform => {
  for (const o of ORIENTATIONS) {
    const t = {
      x: Q[0].x - applyMatrix(o.m, P[0]).x,
      y: Q[0].y - applyMatrix(o.m, P[0]).y,
    };
    const fits = P.every((p, i) => {
      const r = applyMatrix(o.m, p);
      return r.x + t.x === Q[i].x && r.y + t.y === Q[i].y;
    });
    if (fits) return { rotation: o.rotation, flip: o.flip, translate: t };
  }
  throw new Error("No rotation/flip/translation maps these points");
}

export const applyTransformToNode = (node: Coordinates, transform: Transform): Coordinates => {
  const rotated = applyMatrix(ORIENTATIONS.find((o) => o.rotation === transform.rotation && o.flip === transform.flip)!.m, node);
  return { x: rotated.x + transform.translate.x, y: rotated.y + transform.translate.y };
}

export const findPositionOf = (node: number, graph: Graph): string => {
  const grid = buildGrid(graph);
  const transform = solveGridTransform(
    [grid.get(1)!, grid.get(2)!, grid.get(3)!],
    [GRID_SHIFT[1], GRID_SHIFT[2], GRID_SHIFT[3]],
  );
  const pos = applyTransformToNode(grid.get(node)!, transform);
  return [pos.x, pos.y].join(',');
};

export default function solve(): string {
  const input = readInput(new URL('../input', import.meta.url));
  const graph = instructionsToGraph(input);

  return findPositionOf(2026, graph);
}
