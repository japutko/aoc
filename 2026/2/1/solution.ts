import { readInput } from '../../../utils/readInput';

const PATTERN = 'roygbv';
const colorPositions = new Map<string, number>([['r', 0], ['o', 1], ['y', 2], ['g', 3], ['b', 4], ['v', 5]]);

export const getDistanceBetweenPositions = (from: number, to: number): number => {
  if (from === to) {
    return PATTERN.length;
  }
  if (from < to) {
    return to - from;
  }
  return PATTERN.length - from + to;
}

export const calculateTravelDistance = (program: string): number => {
  const instructions = Array.from(program);

  let distance = 0, position = 0;

  for (let i = 0; i < instructions.length; i++) {
    const currentInstruction = instructions[i];
    const nextPosition = colorPositions.get(currentInstruction);
    const toTravel = getDistanceBetweenPositions(position, nextPosition);

    position = nextPosition;
    distance += toTravel;
  }

  return distance;
}

export default function solve(): number {
  const program = readInput(new URL('../input', import.meta.url))[0];

  return calculateTravelDistance(program);
}
