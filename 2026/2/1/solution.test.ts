import {describe, expect, it} from 'vitest';
import solve, {calculateTravelDistance, getDistanceBetweenPositions} from "./solution";

describe('solution', () => {
  describe('#getDistanceBetweenPositions', () => {
    it ('returns six for full circle', () => {
      const result = getDistanceBetweenPositions(0, 0);

      expect(result).toEqual(6);
    });
    it ('returns (to-from) for non-rotating target', () => {
      const result = getDistanceBetweenPositions(1, 4);

      expect(result).toEqual(3);
    });
    it ('returns (length-to)+(length+from) for non-rotating target', () => {
      const result = getDistanceBetweenPositions(5, 1);

      expect(result).toEqual(2);
    });
  });
  describe('#calculateTravelDistance', () => {
    it.each([
      {program: 'obbvb', distance: 16},
      {program: 'roygbv', distance: 11},
      {program: 'vbgyor', distance: 30},
    ])('returns $distance for program $program', ({program, distance}) => {
      const result = calculateTravelDistance(program);

      expect(result).toEqual(distance);
    });
  });
  describe('#solve', () => {
    it('returns the correct result', () => {
      const result = solve();

      expect(result).toEqual(3914);
    });
  });
});
