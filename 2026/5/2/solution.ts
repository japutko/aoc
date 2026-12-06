import { readInput } from '../../../utils/readInput';
import { applyButton } from '../1/solution';

export const getPossibleNumbers = (items: string[]): number[] => {
  const seen = new Set<number>([0]);
  const queue: number[] = [0];

  while (queue.length) {
    const current = queue.pop()!;
    for (const item of items) {
      const next = applyButton(current, item);
      if (!Number.isInteger(next) || next < 0 || next > 9999 || seen.has(next)) {
        continue;
      }
      seen.add(next);
      queue.push(next);
    }
  }

  return [...seen];
};

export const countPossibleNumbers = (microwaveInstructions: string): number => {
  const buttons = microwaveInstructions.split(' ').map((s) => s.replace(/[\[\]]/g, ''));

  const possibleNumbers = getPossibleNumbers(buttons);

  return possibleNumbers.reduce((acc, num) => acc + num, 0);
}

export default function solve(): number {
  const input = readInput(new URL('../input', import.meta.url));
  const microwaveInstructions = input[0];

  return countPossibleNumbers(microwaveInstructions);
}
