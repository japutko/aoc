import { describe, expect, it } from 'vitest';
import solve from './solution';

describe('solution', () => {
  describe('#solve', () => {
    it('returns the answer', () => {
      const result = solve();

      expect(result).toBe(1642);
    });
  });
});
