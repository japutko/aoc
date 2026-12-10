import { describe, expect, it, vi } from 'vitest';
import { readInput } from '../../../utils/readInput';
import { fillResolvableTiles, mapInputToTiles, type Tile } from '../1/solution';
import solve, { fillLoop } from './solution';

// Keeps the real implementation, but lets a test override it.
vi.mock('../../../utils/readInput', { spy: true });

// Sample data from ../puzzle.md
const SMALL_BOARD = ['...#..', '......', 'F...F.', 'L..7..', '......', '...#..'];
const SMALL_BOARD_LOOP = ['F-7#F7', 'L7|FJ|', 'FJLJFJ', 'L7F7L7', 'FJ|L7|', 'L-J#LJ'];

const LARGE_BOARD = [
  '..........',
  '.|.F..|...',
  '..|....-..',
  '...L.F-..J',
  'L...#...-.',
  '.....-...|',
  '..7#L..|..',
  '|.........',
  '..||..-.-.',
  '..........',
];
const LARGE_BOARD_LOOP = [
  'F7F-7F7F-7',
  '|||FJ||L7|',
  '||||FJL-J|',
  '|LJLJF---J',
  'L--7#L---7',
  'F--JF-7F7|',
  '|F7#L7||||',
  '|||F7|LJLJ',
  '|||||L---7',
  'LJLJL----J',
];

const toTiles = (board: string[]): Tile[][] =>
  mapInputToTiles(board.map((line) => line.split('')));

const toBoard = (tiles: Tile[][]): string[] =>
  tiles.map((row) => row.map((tile) => tile.symbol).join(''));

describe('solution', () => {
  describe('#fillLoop', () => {
    it.each([
      ['small', SMALL_BOARD, SMALL_BOARD_LOOP],
      ['large', LARGE_BOARD, LARGE_BOARD_LOOP],
    ])('repairs the %s example board into a single loop', (_name, board, expected) => {
      expect(toBoard(fillLoop(fillResolvableTiles(toTiles(board))))).toEqual(expected);
    });

    it('throws when there would have to be two loops', () => {
      expect(() => fillLoop(toTiles(['F7#F7', 'LJ#LJ']))).toThrow('single loop');
    });
  });

  describe('#solve', () => {
    it.each([
      ['small', SMALL_BOARD, 662985],
      ['large', LARGE_BOARD, 2663193],
    ])('returns the print time of the %s example', (_name, board, expected) => {
      vi.mocked(readInput).mockReturnValueOnce(board);

      expect(solve()).toBe(expected);
    });

    it('returns the correct reconstruction time of input', () => {
      expect(solve()).toBe(8724107804);
    });
  });
});
