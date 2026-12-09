import { readInput } from '../../../utils/readInput';

export const findLetter = (seed: string, position: number): string => {
  if (!seed) {
    throw new Error('Give me seed of length at least 1');
  }

  let current = position;

  while (current >= seed.length) {
    // How many appended letters come before this one
    const lettersBefore = current - seed.length;

    // Steps 1 to N append 1 + 2 + ... + N = N(N+1)/2 letters in total.
    // Solving N(N+1)/2 = lettersBefore with the quadratic formula gives N.
    // The 8 is 4 (from the formula) times 2 (from the "/2" above).
    const exactSteps = (-1 + Math.sqrt(1 + 8 * lettersBefore)) / 2;

    // Round down to the fully completed steps; our letter is in the next one
    const completedSteps = Math.floor(exactSteps);
    const step = completedSteps + 1;

    // The block for this step starts after the seed and all completed steps
    const lettersInCompletedSteps = (completedSteps * (completedSteps + 1)) / 2;
    const blockStart = seed.length + lettersInCompletedSteps;
    const offset = current - blockStart;

    // This step copied `step` letters, starting at index step-1, in reverse.
    // So offset 0 came from the last of those letters, offset 1 from the one before, etc.
    const sourceStart = step - 1;
    const sourceEnd = sourceStart + step - 1;
    current = sourceEnd - offset;
  }

  return seed[current];
};

export const findPassword = (seed: string, start: number, length: number): string => {
  return Array.from({ length }, (_, i) => findLetter(seed, start + i)).join('');
};

const START_PREFIX = 100_000_000_000_000;

export default function solve(): string {
  const input = readInput(new URL('../input', import.meta.url));
  const seed = input[0].split(': ')[1];
  const start = START_PREFIX + Number(input[1].split(': ')[1]);
  const length = Number(input[2].split(': ')[1]);

  return findPassword(seed, start - 1, length);
}
