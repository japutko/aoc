import { describe, expect, it } from 'vitest';
import solve, { findTopThree } from './solution';

const sampleInput = [
  57, 57, 55, 57, 76, 78, 57, 45, 43, 78, 43, 76, 43, 78, 57, 45, 57, 76, 43,
  43, 76,
];

describe('solution', () => {
  describe('findTopThree', () => {
    it('returns the top three most frequent ids', () => {
      const expected = [
        [57, 6],
        [43, 5],
        [76, 4],
      ];

      const result = findTopThree(sampleInput);

      expect(result).toEqual(expected);
    });
  });

  it('returns top three elements multiplied', () => {
    const result = solve();

    expect(result).toBe(294403265);
  });
});
