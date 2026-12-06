import { describe, expect, it } from 'vitest';
import solve, { countPossibleNumbers, getPossibleNumbers } from './solution';

const exampleButtons = ['9', '*9', '/2', '1->9', 'oct', 'bksp'];

describe('solution', () => {
  describe('#getPossibleNumbers', () => {
    it('always includes the starting value 0', () => {
      expect(getPossibleNumbers([])).toEqual([0]);
    });

    it('returns each reachable number only once', () => {
      const numbers = getPossibleNumbers(exampleButtons);
      expect(new Set(numbers).size).toBe(numbers.length);
    });

    it('stops at the display limit instead of looping forever', () => {
      expect(getPossibleNumbers(['*2', '1'])).not.toContain(10000);
      expect(Math.max(...getPossibleNumbers(['9', '9']))).toBe(9999);
    });

    it('treats a button that would exceed four digits as doing nothing', () => {
      // 4096 * 2 = 8192 is reachable, but 8192 * 2 = 16384 is not
      const numbers = getPossibleNumbers(['4', '0', '9', '6', '*2']);
      expect(numbers).toContain(8192);
      expect(numbers).not.toContain(16384);
    });

    it('only returns integers between 0 and 9999', () => {
      for (const n of getPossibleNumbers(exampleButtons)) {
        expect(Number.isInteger(n)).toBe(true);
        expect(n).toBeGreaterThanOrEqual(0);
        expect(n).toBeLessThanOrEqual(9999);
      }
    });

    it('includes every number from the three-press example', () => {
      const numbers = getPossibleNumbers(exampleButtons);
      for (const n of [1, 2, 4, 5, 8, 9, 11, 13, 36, 40, 49, 81, 89, 99, 119, 121, 143, 729, 819, 891, 999]) {
        expect(numbers).toContain(n);
      }
    });
  });

  describe('#countPossibleNumbers', () => {
    it('sums every number reachable with any number of presses for the example', () => {
      expect(
        countPossibleNumbers('[9] [*9] [/2] [1->9] [oct] [bksp]'),
      ).toBe(35332647);
    });
  });

  describe('#solve', () => {
    it('returns the correct result for input', () => {
      expect(solve()).toBe(40190719);
    });
  });
});
