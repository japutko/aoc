import { describe, expect, it } from 'vitest';
import solve from './solution';

describe('solution', () => {
  describe('#solve', () => {
    it('returns the password', () => {
      expect(solve()).toBe('kfjqgbwnkffwqgbw');
    });
  });
});
