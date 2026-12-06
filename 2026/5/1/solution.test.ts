import { describe, expect, it } from 'vitest';
import solve, {
  applyButton,
  countPossibleNumbers,
  executeVariations,
  isBkspButton,
  isNumberDivider,
  isNumberMultiplier,
  isNumberSetter,
  isNumberShifter,
  isOctButton,
  sumUniqueNumbers,
  variationsWithRepetition,
} from './solution';

describe('solution', () => {
  describe('button type detection', () => {
    it.each([
      ['9', 'setter'],
      ['*9', 'multiplier'],
      ['/2', 'divider'],
      ['1->9', 'shifter'],
      ['oct', 'oct'],
      ['bksp', 'bksp'],
    ])('detects %s as %s', (button, type) => {
      expect(isNumberSetter(button)).toBe(type === 'setter');
      expect(isNumberMultiplier(button)).toBe(type === 'multiplier');
      expect(isNumberDivider(button)).toBe(type === 'divider');
      expect(isNumberShifter(button)).toBe(type === 'shifter');
      expect(isOctButton(button)).toBe(type === 'oct');
      expect(isBkspButton(button)).toBe(type === 'bksp');
    });
  });

  describe('#applyButton', () => {
    it.each([
      // [A]: appends, replacing a leading 0
      [0, '3', 3],
      [3, '3', 33],
      // [*A]: multiplies
      [0, '*11', 0],
      [123, '*11', 1353],
      // [/A]: divides, rounded down
      [118, '/7', 16],
      [16, '/7', 2],
      // [A->B]: replaces all instances
      [101, '1->8', 808],
      [0, '0->8', 8],
      // [oct]: replaces value with its octal digits
      [123, 'oct', 173],
      [173, 'oct', 255],
      // [bksp]: removes rightmost digit
      [26, 'bksp', 2],
      [2, 'bksp', 0],
      [0, 'bksp', 0],
    ])('turns %i with [%s] into %i', (current, button, expected) => {
      expect(applyButton(current, button)).toBe(expected);
    });

    it.each([
      [['9', 'oct', 'bksp'], 1],
      [['9', '/2', '/2'], 2],
      [['9', '/2'], 4],
      [['9', 'oct', '/2'], 5],
      [['9', '*9', 'bksp'], 8],
      [['9'], 9],
      [['9', 'oct'], 11],
      [['9', 'oct', 'oct'], 13],
      [['9', '/2', '*9'], 36],
      [['9', '*9', '/2'], 40],
      [['9', '9', '/2'], 49],
      [['9', '*9'], 81],
      [['9', '*9', '1->9'], 89],
      [['9', '9'], 99],
      [['9', 'oct', '9'], 119],
      [['9', '*9', 'oct'], 121],
      [['9', '9', 'oct'], 143],
      [['9', '*9', '*9'], 729],
      [['9', '*9', '9'], 819],
      [['9', '9', '*9'], 891],
      [['9', '9', '9'], 999],
    ])('reaches the example value via %j -> %i', (buttons, expected) => {
      expect(buttons.reduce(applyButton, 0)).toBe(expected);
    });
  });

  describe('#variationsWithRepetition', () => {
    it('produces n^k ordered variations', () => {
      expect(variationsWithRepetition(['a', 'b'], 2)).toEqual([
        ['a', 'a'],
        ['a', 'b'],
        ['b', 'a'],
        ['b', 'b'],
      ]);
    });

    it('produces 6^3 variations for the example buttons', () => {
      const buttons = ['9', '*9', '/2', '1->9', 'oct', 'bksp'];
      expect(variationsWithRepetition(buttons, 3)).toHaveLength(216);
    });

    it('produces a single empty variation for k = 0', () => {
      expect(variationsWithRepetition(['a'], 0)).toEqual([[]]);
    });
  });

  describe('#executeVariations', () => {
    it('applies each variation starting from 0', () => {
      expect(
        executeVariations([
          ['9', '*9', '*9'],
          ['9', '9', 'oct'],
          ['9', '/2', '/2'],
        ]),
      ).toEqual([729, 143, 2]);
    });
  });

  describe('#sumUniqueNumbers', () => {
    it('counts each distinct number only once', () => {
      expect(sumUniqueNumbers([9, 81, 9, 729, 81])).toBe(819);
    });

    it('returns 0 for an empty list', () => {
      expect(sumUniqueNumbers([])).toBe(0);
    });
  });

  describe('#countPossibleNumbers', () => {
    it('sums every number reachable in at most three presses for the example', () => {
      expect(
        countPossibleNumbers('[9] [*9] [/2] [1->9] [oct] [bksp]'),
      ).toBe(4268);
    });
  });

  describe('#solve', () => {
    it('returns the correct result for input', () => {
      expect(solve()).toBe(26341);
    });
  });
});
