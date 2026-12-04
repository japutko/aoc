import { describe, expect, it } from 'vitest';
import solve, {
  findMinInstructionsForCode,
  sumMinimalInstructions,
} from './solution';

describe('solution', () => {
  describe('#findMinInstructionsForCode', () => {
    it.each([
      ['rgbrgbrgbr', 3],
      ['?rv', 2],
      ['o??v???y', 5],
      ['??bg?v??', 4],
      ['??b?????', 1],
      ['???', 1],
    ])('finds the minimum instructions for %s', (code, expected) => {
      expect(findMinInstructionsForCode(Array.from(code))).toBe(expected);
    });

    it('returns zero for an empty code', () => {
      expect(findMinInstructionsForCode([])).toBe(0);
    });
  });

  describe('#sumMinimalInstructions', () => {
    it('sums the minimum instructions from the puzzle example', () => {
      const codes = [
        'rgbrgbrgbr',
        '?rv',
        'o??v???y',
        '??bg?v??',
        '??b?????',
        '???',
      ];

      expect(
        sumMinimalInstructions(codes.map((code) => Array.from(code))),
      ).toBe(16);
    });
  });

  describe('#solve', () => {
    it('solves the example input', () => {
      const result = solve();
      expect(result).toBe(8132);
    });
  });
});
