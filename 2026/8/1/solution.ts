import { readInput } from '../../../utils/readInput';

export const expandSeed = (seed: string, stopLength: number, step = 0): string => {
  if (!seed) {
    throw new Error('Give me seed of length at least 1');
  }

  if (seed.length >= stopLength) {
    return seed;
  }

  const reversedStep = seed.substring(step, step + step + 1).split('').reverse().join('');
  const expandedSeed = seed + reversedStep;

  return expandSeed(expandedSeed, stopLength, step + 1);
};

export const findPassword = (seed: string, start: number, length: number): string => {
  const expandedSeed = expandSeed(seed, start + length);
  return expandedSeed.substring(start, start + length);
};

export default function solve(): string {
  const input = readInput(new URL('../input', import.meta.url));
  const seed = input[0].split(': ')[1];
  const start = Number(input[1].split(': ')[1]);
  const length = Number(input[2].split(': ')[1]);

  return findPassword(seed, start - 1, length);
}
