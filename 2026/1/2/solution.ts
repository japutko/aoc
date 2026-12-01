import { readInput } from '../../../utils/readInput';

const toNumber = (s: string) => parseInt(s.trim(), 10);

export const findLastThree = (ids: number[]): number[][] => {
  const hash = new Map<number, number>();
  const lastThree = [
    [0, Infinity],
    [0, Infinity],
    [0, Infinity],
  ];

  ids.forEach((id) => {
    const count = (hash.get(id) || 0) + 1;
    hash.set(id, count);
  });

  hash.forEach((hashCount, hashId) => {
    let localMaxIndex = 0;
    for (let i = 1; i < lastThree.length; i++) {
      if (lastThree[i][1] > lastThree[localMaxIndex][1]) {
        localMaxIndex = i;
      }
    }
    if (hashCount < lastThree[localMaxIndex][1]) {
      lastThree[localMaxIndex] = [hashId, hashCount];
      return;
    }
  });

  return lastThree;
};

export default function solve(): number {
  const input = readInput(new URL('../input', import.meta.url));

  const ids: number[] = input.map(toNumber);

  const lastThree = findLastThree(ids);

  return lastThree[0][0] * lastThree[1][0] * lastThree[2][0];
}
