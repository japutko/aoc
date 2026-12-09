import { describe, expect, it } from 'vitest';
import solve, { expandSeed, findPassword } from './solution';

describe('solution', () => {
  describe('#expandSeed', () => {
    it.each([
      [1, 'abcdea'],
      [2, 'abcdeacb'],
      [3, 'abcdeacbedc'],
      [4, 'abcdeacbedccaed'],
      [5, 'abcdeacbedccaedebcae'],
      [6, 'abcdeacbedccaedebcaecdebca'],
      [7, 'abcdeacbedccaedebcaecdebcaaccdebc'],
      [8, 'abcdeacbedccaedebcaecdebcaaccdebcdeaccdeb'],
      [9, 'abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccde'],
      [10, 'abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccdeacbedeaccd'],
      [11, 'abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccdeacbedeaccdceacbedeacc'],
    ])('expands the seed through step %i', (_step, expected) => {
      expect(expandSeed('abcde', expected.length)).toBe(expected);
    });

    it('completes the whole step when it overshoots the stop length', () => {
      expect(expandSeed('abcde', 7)).toBe('abcdeacb');
    });

    it('returns the seed when it is already long enough', () => {
      expect(expandSeed('abcde', 3)).toBe('abcde');
    });

    it('throws on an empty seed', () => {
      expect(() => expandSeed('', 10)).toThrow('Give me seed of length at least 1');
    });
  });

  describe('#findPassword', () => {
    it('returns the password from the puzzle example', () => {
      expect(findPassword('abcde', 60 - 1, 8)).toBe('dceacbed');
    });
  });

  describe('#solve', () => {
    it('returns the password', () => {
      expect(solve()).toBe('jgbgqwfjgqnkfwbg');
    });
  });
});
