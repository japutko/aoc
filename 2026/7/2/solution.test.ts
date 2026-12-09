import { describe, expect, it } from 'vitest';
import solve from './solution';

describe('solution', () => {
  describe('#solve', () => {
    it('returns coordinates of X', () => {
      expect(solve()).toBe('17145,11085');
    });
  });
});
