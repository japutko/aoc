import { readInput } from '../../../utils/readInput';

const TREE = '#';
const GROUND = '.';

/**
 * Expands square window from current position.
 * Checks 3 remaining corners of a square to determine number of squares.
 */
export const countPossibleSquaresFromPosition = (
  grid: string[][],
  x: number,
  y: number,
): number => {
  let count = 0;
  let edgeLength = 1;

  while (y + edgeLength < grid.length && x + edgeLength < grid[0].length) {
    const topRightCorner = grid[y][x + edgeLength];
    const bottomLeftCorner = grid[y + edgeLength][x];
    const bottomRightCorner = grid[y + edgeLength][x + edgeLength];

    if (
      topRightCorner === TREE &&
      bottomLeftCorner === TREE &&
      bottomRightCorner === TREE
    ) {
      count++;
    }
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
      total += countPossibleSquaresFromPosition(grid, x, y);
    }
  }

  return total;
};

export default function solve(): number {
  const input: string[] = readInput(new URL('../input', import.meta.url));
  const grid: string[][] = input.map((line) => Array.from(line));

  return countSquares(grid);
}
