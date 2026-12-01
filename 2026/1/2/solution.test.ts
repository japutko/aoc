import { describe, expect, it } from 'vitest';
import solve, { findLastThree } from './solution';

const sampleInput = [
  57, 57, 55, 57, 76, 78, 57, 45, 43, 78, 43, 76, 43, 78, 57, 45, 57, 76, 43,
  43, 76,
];

describe('solution', () => {
  describe('findLastThree', () => {
    it('returns the last three least frequent ids', () => {
      const expected = [
        [55, 1],
        [45, 2],
        [78, 3],
      ];

      const result = findLastThree(sampleInput);

      expect(result.sort((a, b) => a[1] - b[1])).toEqual(expected);
    });
  });

  it('returns last three elements multiplied', () => {
    const result = solve();

    expect(result).toBe(27766011);
  });
});
