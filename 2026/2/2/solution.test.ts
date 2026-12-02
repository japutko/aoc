import {describe, expect, it} from 'vitest';
import solve, {calculateTravelDistance} from "./solution";

describe('solution', () => {
  describe('#calculateTravelDistance', () => {
    it.each([
      {program: 'vrvbvg', distance: 33},
      {program: 'groovyyoyo', distance: 55},
      {program: 'roygbvroygbvroygbv', distance: 103},
    ])('returns $distance for program $program', ({program, distance}) => {
      const result = calculateTravelDistance(program);

      expect(result).toEqual(distance);
    });
  });
  describe('#solve', () => {
    it('returns the correct result', () => {
      const result = solve();

      expect(result).toEqual(6451);
    });
  });
});
