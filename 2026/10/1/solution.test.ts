import { describe, expect, it, vi } from 'vitest';
import { readInput } from '../../../utils/readInput';
import solve, { findShelter, getPossibleMoves, sumRegions } from './solution';

// Keeps the real implementation, but lets a test override it.
vi.mock('../../../utils/readInput', { spy: true });

// Sample data from ../puzzle.md
const FIRST_REGION = [
  '###################',
  '#@#...#@....#@....#',
  '#.#.#.#.###.#.#####',
  '#...#.#.#.#.#.#...#',
  '#.#####.#.#.#.#.#.#',
  '#....S#...#S#...#S#',
  '###################',
];
const SECOND_REGION = [
  '#########################',
  '#@..#.#@....#@..#.#@....#',
  '#.###.#.#####.#.#.#####.#',
  '#.....#.#...#.#.#.#.#...#',
  '#####.#.#.###.###.#.#.###',
  '#....S#....S#....S#....S#',
  '#########################',
];
const THIRD_REGION = [
  '#########################',
  '#@..#...#@....#.#@......#',
  '#.#.#.#.#.#####.#.#.#####',
  '#.#...#.#.#.....#.#.....#',
  '#.#######.#.###.#.#####.#',
  '#...#...#.#...#.#.#...#.#',
  '#.#.#.###.###.#.#.###.#.#',
  '#.#....S#.....#S#...#..S#',
  '#########################',
];

const toGrid = (region: string[]): string[][] => region.map((line) => line.split(''));

describe('solution', () => {
  describe('#getPossibleMoves', () => {
    const grid = toGrid(FIRST_REGION);

    it('returns the only way out of the start position', () => {
      const start = { x: 1, y: 1 };

      expect(getPossibleMoves(start, start, grid)).toEqual([
        { direction: 'down', position: { x: 1, y: 2 } },
      ]);
    });

    it('returns every way out of a crossroad, except the way back', () => {
      const moves = getPossibleMoves({ x: 1, y: 3 }, { x: 1, y: 2 }, grid);

      expect(moves).toHaveLength(2);
      expect(moves).toEqual(
        expect.arrayContaining([
          { direction: 'down', position: { x: 1, y: 4 } },
          { direction: 'right', position: { x: 2, y: 3 } },
        ]),
      );
    });

    it('returns nothing in a dead end', () => {
      const deadEnd = toGrid(['####', '#..#', '####']);

      expect(getPossibleMoves({ x: 2, y: 1 }, { x: 1, y: 1 }, deadEnd)).toEqual([]);
    });
  });

  describe('#findShelter', () => {
    it.each([
      ['leftmost', { x: 1, y: 1 }, 8],
      ['middle', { x: 7, y: 1 }, 8],
      ['last', { x: 13, y: 1 }, 12],
    ])('counts the instructions for the %s robot', (_name, robot, expected) => {
      expect(findShelter(robot, toGrid(FIRST_REGION))).toBe(expected);
    });
  });

  describe('#sumRegions', () => {
    it.each([
      ['first', FIRST_REGION, 28],
      ['second', SECOND_REGION, 36],
      ['third', THIRD_REGION, 48],
    ])('returns the fewest instructions for the %s region', (_name, region, expected) => {
      expect(sumRegions([region])).toBe(expected);
    });

    it('multiplies the results of all regions', () => {
      expect(sumRegions([FIRST_REGION, SECOND_REGION, THIRD_REGION])).toBe(48384);
    });
  });

  describe('#solve', () => {
    it('returns the product for the puzzle example', () => {
      // readInput returns the blank lines between regions as empty strings.
      vi.mocked(readInput).mockReturnValueOnce([
        ...FIRST_REGION,
        '',
        ...SECOND_REGION,
        '',
        ...THIRD_REGION,
      ]);

      expect(solve()).toBe(48384);
    });

    it('returns the correct product for input', () => {
      expect(solve()).toBe(38320128000);
    });
  });
});
