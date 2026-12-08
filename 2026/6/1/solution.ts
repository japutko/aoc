import { readInput } from '../../../utils/readInput';

export type Graph = Map<number, Set<number>>;

export const instructionsToGrid = (instructions: string[]): Graph =>
  instructions.reduce((prev, next) => {
    const [node, neighborNumbers] = next.split('-');
    const neighbors = neighborNumbers.split(',').map(Number);
    const nodeNumber = Number(node);

    if (prev.has(nodeNumber)) {
      prev.set(nodeNumber, new Set([...prev.get(nodeNumber)!, ...neighbors]));
    } else {
      prev.set(nodeNumber, new Set(neighbors));
    }

    neighbors.forEach((neighbor) => {
      if (prev.has(neighbor)) {
        prev.get(neighbor)!.add(nodeNumber);
      } else {
        prev.set(neighbor, new Set([nodeNumber]));
      }
    });

    return prev;
  }, new Map<number, Set<number>>());

export const findACorner = (graph: Graph): number => {
  for (const [node, neighbors] of graph.entries()) {
    if (neighbors.size === 2) {
      return node;
    }
  }
  throw new Error('No corner found');
}

export const bfs = (graph: Graph, start: number, depth: number): Set<number> => {
  let prev = new Set<number>();
  let level = new Set<number>([start]);

  for (let d = 0; d < depth; d++) {
    const next = new Set<number>();
    for (const node of level) {
      for (const neighbor of graph.get(node) ?? []) {
        if (!prev.has(neighbor)) next.add(neighbor); // only the previous level can lead backwards
      }
    }
    prev = level;
    level = next;
  }
  return level;
};

export const findCenter = (input: string[]): number => {
  const grid = instructionsToGrid(input);
  const corner = findACorner(grid);

  // it's a square so center has the same distance from all corners
  const centerDistanceFromCorner = Math.sqrt(grid.size) - 1;
  const candidates1 = bfs(grid, corner, centerDistanceFromCorner);
  const neighborCorner = Array.from(candidates1).find((node) => grid.get(node)?.size === 2)!;
  const candidates2 = bfs(grid, neighborCorner, centerDistanceFromCorner);

  const center = Array.from(candidates2).find((node) => candidates1.has(node)) || -1;

  return center;
}

export default function solve(): number {
  const input = readInput(new URL('../input', import.meta.url));

  return findCenter(input);
}
