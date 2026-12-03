import { describe, expect, it } from 'vitest';
import solve, {
  countPossibleSquaresFromPosition,
  countSquares,
} from './solution';

const examples = [
  {
    name: 'the first one-square map',
    grid: [
      ['#', '.', '.', '.', '#'],
      ['.', '.', '.', '.', '.'],
      ['.', '.', '.', '.', '.'],
      ['.', '.', '.', '.', '.'],
      ['#', '.', '.', '.', '#'],
    ],
    expected: 1,
  },
  {
    name: 'the second one-square map',
    grid: [
      ['.', '#', '.', '.', '#'],
      ['.', '.', '.', '.', '.'],
      ['.', '.', '.', '.', '.'],
      ['.', '#', '.', '.', '#'],
      ['.', '.', '.', '.', '.'],
    ],
    expected: 1,
  },
  {
    name: 'the third one-square map',
    grid: [
      ['.', '.', '.', '.', '.'],
      ['.', '#', '#', '.', '.'],
      ['.', '#', '#', '.', '.'],
      ['.', '.', '.', '.', '.'],
      ['.', '.', '.', '.', '.'],
    ],
    expected: 1,
  },
  {
    name: 'the fourth one-square map',
    grid: [
      ['#', '.', '#', '#', '#'],
      ['.', '#', '#', '.', '#'],
      ['#', '#', '.', '#', '#'],
      ['.', '#', '.', '#', '.'],
      ['.', '#', '#', '.', '#'],
    ],
    expected: 1,
  },
  {
    name: 'the first two-square map',
    grid: [
      ['#', '.', '.', '#'],
      ['.', '#', '#', '.'],
      ['.', '#', '#', '.'],
      ['#', '.', '.', '#'],
    ],
    expected: 2,
  },
  {
    name: 'the second two-square map',
    grid: [
      ['#', '.', '.', '.', '#'],
      ['.', '.', '.', '.', '.'],
      ['.', '.', '#', '.', '#'],
      ['.', '.', '.', '.', '.'],
      ['#', '.', '#', '.', '#'],
    ],
    expected: 2,
  },
  {
    name: 'the third two-square map',
    grid: [
      ['#', '.', '.', '.', '#', '.', '.'],
      ['.', '.', '.', '.', '.', '.', '.'],
      ['.', '.', '#', '.', '.', '.', '#'],
      ['.', '.', '.', '.', '.', '.', '.'],
      ['#', '.', '.', '.', '#', '.', '.'],
      ['.', '.', '.', '.', '.', '.', '.'],
      ['.', '.', '#', '.', '.', '.', '#'],
    ],
    expected: 2,
  },
  {
    name: 'the fourth two-square map',
    grid: [
      ['.', '#', '#', '.', '.'],
      ['.', '#', '#', '.', '#'],
      ['.', '.', '.', '.', '.'],
      ['#', '.', '#', '#', '.'],
      ['.', '.', '#', '#', '.'],
    ],
    expected: 2,
  },
  {
    name: 'the four-small-and-one-large-square map',
    grid: [
      ['#', '.', '#', '.', '#'],
      ['.', '.', '.', '.', '.'],
      ['#', '.', '#', '.', '#'],
      ['.', '.', '.', '.', '.'],
      ['#', '.', '#', '.', '#'],
    ],
    expected: 5,
  },
  {
    name: 'the all-tree map',
    grid: [
      ['#', '#', '#', '#', '#'],
      ['#', '#', '#', '#', '#'],
      ['#', '#', '#', '#', '#'],
      ['#', '#', '#', '#', '#'],
      ['#', '#', '#', '#', '#'],
    ],
    expected: 30,
  },
];

describe('solution', () => {
  describe('#countPossibleSquaresFromPosition', () => {
    it('counts squares from the top-left corner of a single-square map', () => {
      expect(countPossibleSquaresFromPosition(examples[0].grid, 0, 0)).toBe(1);
    });
  });

  describe('#countSquares', () => {
    it.each(examples)(
      '$name contains $expected squares',
      ({ grid, expected }) => {
        expect(countSquares(grid)).toBe(expected);
      },
    );
  });

  describe('#solve', () => {
    it('finds the correct number of squares in the input file', () => {
      const result = solve();
      expect(result).toBe(418);
    });
  });
});
