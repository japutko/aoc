import { readInput } from '../../../utils/readInput';

const TREE = '#';
const GROUND = '.';

type Coordinates = {
  x: number;
  y: number;
};

type Square = {
  edgeLength: number;
  topLeft: Coordinates;
  topRight: Coordinates;
  bottomLeft: Coordinates;
  bottomRight: Coordinates;
};

const isForest = (grid: string[][], square: Square): boolean =>
  [square.topRight, square.bottomRight, square.bottomLeft].every(
    (coordinates) => grid[coordinates.y][coordinates.x] === TREE,
  );

const isOutsideGrid = (grid: string[][], square: Square): boolean =>
  [square.topRight, square.bottomRight, square.bottomLeft].some(
    (coordinates) =>
      coordinates.y < 0 ||
      coordinates.y >= grid.length ||
      coordinates.x < 0 ||
      coordinates.x >= grid[0].length,
  );

export const rotateCornersAndCountSquares = (
  grid: string[][],
  square: Square,
): number => {
  let count = !isOutsideGrid(grid, square) && isForest(grid, square) ? 1 : 0;
  const { edgeLength, topLeft } = square;

  if (edgeLength === 1 || topLeft.x === 0) {
    return count;
  }

  for (let i = 1; i < edgeLength; i++) {
    // The two edges are perpendicular vectors (dx, dy) and (-dy, dx).
    const dx = edgeLength - i;
    const dy = i;

    const rotatedSquare: Square = {
      ...square,
      topRight: { x: topLeft.x + dx, y: topLeft.y + dy },
      bottomRight: { x: topLeft.x + dx - dy, y: topLeft.y + dx + dy },
      bottomLeft: { x: topLeft.x - dy, y: topLeft.y + dx },
    };

    if (rotatedSquare.bottomLeft.x < 0) {
      return count;
    }

    if (!isOutsideGrid(grid, rotatedSquare) && isForest(grid, rotatedSquare)) {
      count++;
    }
  }

  return count;
};

/**
 * Expands square window from current position.
 * Checks 3 remaining corners of a square to determine number of squares.
 * Rotates the square window around the first corner.
 */
export const countRotatingSquaresFromPosition = (
  grid: string[][],
  x: number,
  y: number,
): number => {
  let count = 0;
  let edgeLength = 1;

  while (y + edgeLength < grid.length && edgeLength < grid[0].length) {
    count += rotateCornersAndCountSquares(grid, {
      edgeLength,
      topLeft: { x, y },
      topRight: { x: x + edgeLength, y },
      bottomLeft: { x, y: y + edgeLength },
      bottomRight: { x: x + edgeLength, y: y + edgeLength },
    });

    edgeLength++;
  }
  return count;
};

export const countSquares = (grid: string[][]): number => {
  let total = 0;

  for (let y = 0; y < grid.length - 1; y++) {
    for (let x = 0; x < grid[y].length - 1; x++) {
      if (grid[y][x] === GROUND) {
        continue;
      }
      total += countRotatingSquaresFromPosition(grid, x, y);
    }
  }

  return total;
};

export default function solve(): number {
  const input: string[] = readInput(new URL('../input', import.meta.url));
  const grid: string[][] = input.map((line) => Array.from(line));

  return countSquares(grid);
}
