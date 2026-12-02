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

/**
 * Rearranges the instructions to maximize the travel distance.
 * Program always starts on 'r', then looks for the longest distance,
 * so the order is r -> v -> b -> g -> y -> o
 *
 * @param instructions The original instructions.
 * @returns The rearranged instructions.
 */
export const rearrangeInstructions = (instructions: string[]): string[] => {
  const orderPreference = new Map<string, number>([['r', 5], ['v', 4], ['b', 3], ['g', 2], ['y', 1], ['o', 0]]);
  return instructions.sort((prev, next) => {
    return orderPreference.get(next) - orderPreference.get(prev);
  });
}

export const calculateTravelDistance = (program: string): number => {
  const instructions = rearrangeInstructions(Array.from(program));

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