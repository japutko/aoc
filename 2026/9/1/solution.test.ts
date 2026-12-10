import { describe, expect, it, vi } from 'vitest';
import { readInput } from '../../../utils/readInput';
import solve, {
  calculateReconstructionTime,
  fillResolvableTiles,
  mapInputToTiles,
  type Tile,
} from './solution';

// Keeps the real implementation, but lets a test override it.
vi.mock('../../../utils/readInput', { spy: true });

type Trace = Extract<Tile, { connectingDirections: unknown }>;

// Sample data from ../puzzle.md
const SMALL_BOARD = ['...#..', '......', 'F...F.', 'L..7..', '......', '...#..'];
const SMALL_BOARD_REPAIRED = ['F-7#F7', 'L.....', 'F..JF.', 'L..7..', 'F.....', 'L-J#LJ'];

const TINY_BOARD = ['F-7', '|#|', 'L-J'];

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
const LARGE_BOARD_REPAIRED = [
  'F7F-.....7',
  '|||F..|L..',
  '..||FJL-..',
  '...LJF-..J',
  'L..7#L..-7',
  'F..JF-.F7|',
  '|F7#L..|||',
  '|||F...JLJ',
  '||||..---7',
  'LJLJL----J',
];

const toTiles = (board: string[]): Tile[][] =>
  mapInputToTiles(board.map((line) => line.split('')));

const toBoard = (tiles: Tile[][]): string[] =>
  tiles.map((row) => row.map((tile) => tile.symbol).join(''));

const totalTime = (tiles: Tile[][]): number =>
  tiles.flat().reduce((time, tile) => time + calculateReconstructionTime(tile), 0);

describe('solution', () => {
  describe('#calculateReconstructionTime', () => {
    it.each([
      ['|', 2],
      ['-', 3],
      ['F', 5],
      ['7', 7],
      ['L', 11],
      ['J', 13],
    ])('uses the base time of %s in the top-left corner', (symbol, expected) => {
      const [[trace]] = toTiles([symbol]);

      expect(calculateReconstructionTime(trace)).toBe(expected);
    });

    it('applies the position factor to the bottom-right tile of a 3x26 board', () => {
      const tiles = toTiles([...Array<string>(25).fill('...'), '..J']);

      expect(calculateReconstructionTime(tiles[25][2])).toBe(26338);
    });

    it.each(['#', '.'])('takes no time for %s', (symbol) => {
      const [[tile]] = toTiles([symbol]);

      expect(calculateReconstructionTime(tile)).toBe(0);
    });
  });

  describe('#mapInputToTiles', () => {
    it('keeps the symbols and layout of the board', () => {
      expect(toBoard(toTiles(SMALL_BOARD))).toEqual(SMALL_BOARD);
    });

    it('stores the position of each tile', () => {
      const tiles = toTiles(SMALL_BOARD);

      expect(tiles[2][4].position).toEqual({ x: 4, y: 2 });
    });

    it('links a tile to its four neighbors', () => {
      const tiles = toTiles(SMALL_BOARD);
      const tile = tiles[2][4] as Trace;

      expect(tile.neighbors.top).toBe(tiles[1][4]);
      expect(tile.neighbors.bottom).toBe(tiles[3][4]);
      expect(tile.neighbors.left).toBe(tiles[2][3]);
      expect(tile.neighbors.right).toBe(tiles[2][5]);
    });

    it('has no neighbors beyond the edges of the board', () => {
      const tiles = toTiles(SMALL_BOARD);

      expect(tiles[0][0]).toMatchObject({ neighbors: { top: null, left: null } });
      expect(tiles[5][5]).toMatchObject({ neighbors: { bottom: null, right: null } });
    });

    it('does not give neighbors to obstructions', () => {
      const tiles = toTiles(SMALL_BOARD);

      expect(tiles[0][3]).toEqual({ symbol: '#', position: { x: 3, y: 0 } });
    });

    it.each([
      ['|', { top: true, bottom: true, left: false, right: false }],
      ['-', { top: false, bottom: false, left: true, right: true }],
      ['F', { top: false, bottom: true, left: false, right: true }],
      ['7', { top: false, bottom: true, left: true, right: false }],
      ['L', { top: true, bottom: false, left: false, right: true }],
      ['J', { top: true, bottom: false, left: true, right: false }],
    ])('sets the connecting directions of %s', (symbol, expected) => {
      const [[tile]] = toTiles([symbol]);

      expect((tile as Trace).connectingDirections).toEqual(expected);
    });
  });

  describe('#fillResolvableTiles', () => {
    it.each([
      ['small', SMALL_BOARD, SMALL_BOARD_REPAIRED],
      ['large', LARGE_BOARD, LARGE_BOARD_REPAIRED],
    ])('repairs the %s example board', (_name, board, expected) => {
      const tiles = toTiles(board);

      fillResolvableTiles(tiles);

      expect(toBoard(tiles)).toEqual(expected);
    });

    it('returns the complete grid, including tiles which were not broken', () => {
      expect(toBoard(fillResolvableTiles(toTiles(SMALL_BOARD)))).toEqual(
        SMALL_BOARD_REPAIRED,
      );
    });

    it('leaves a board without broken tiles unchanged', () => {
      expect(toBoard(fillResolvableTiles(toTiles(TINY_BOARD)))).toEqual(TINY_BOARD);
    });

    it.each([
      ['small', SMALL_BOARD, 290521],
      ['tiny', TINY_BOARD, 50104],
      ['large', LARGE_BOARD, 1853455],
    ])('gives the expected print time of the %s example', (_name, board, expected) => {
      const tiles = toTiles(board);

      fillResolvableTiles(tiles);

      expect(totalTime(tiles)).toBe(expected);
    });
  });

  describe('#solve', () => {
    it.each([
      ['small', SMALL_BOARD, 290521],
      ['tiny', TINY_BOARD, 50104],
      ['large', LARGE_BOARD, 1853455],
    ])('returns the print time of the %s example', (_name, board, expected) => {
      vi.mocked(readInput).mockReturnValueOnce(board);

      expect(solve()).toBe(expected);
    });

    it('returns the correct reconstruction time of input', () => {
      expect(solve()).toBe(7900614718);
    });
  });
});
