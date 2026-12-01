import { readInput } from '../../../utils/readInput';

const toNumber = (s: string) => parseInt(s.trim(), 10);

export const findTopThree = (ids: number[]): number[][] => {
  const hash = new Map<number, number>();
  const topThree = [
    [0, 0],
    [0, 0],
    [0, 0],
  ];

  ids.forEach((id) => {
    const count = (hash.get(id) || 0) + 1;
    hash.set(id, count);

    for (let i = 0; i < topThree.length; i++) {
      const tuple = topThree[i];
      if (tuple[1] < count) {
        tuple[0] = id;
        tuple[1] = count;
        return;
      }
    }
  });

  return topThree;
};

export default function solve(): number {
  const input = readInput(new URL('../input', import.meta.url));

  const ids: number[] = input.map(toNumber);

  const topThree = findTopThree(ids);

  return topThree[0][0] * topThree[1][0] * topThree[2][0];
}
