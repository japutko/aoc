import { readInput } from '../../../utils/readInput';

export type AtRelation = {
  type: 'AT';
  coordinates: { x: number, y: number };
}

export type BetweenRelation = {
  type: 'BETWEEN';
  referenceNodes: string[];
}

export type FromRelation = {
  type: 'FROM';
  referenceNode: string;
  coordinates: { x: number, y: number };
}

export type Relation = AtRelation | BetweenRelation | FromRelation;

export type Instructions = Record<string, Relation>

export const parseAtRelation = (info: string[]): AtRelation => {
  const [x, y] = info[3].split(',').map(Number);

  return {
    type: 'AT',
    coordinates: { x, y },
  }
};

export const parseBetweenRelation = (info: string[]): BetweenRelation => {
  return {
    type: 'BETWEEN',
    referenceNodes: [info[3], info[5]],
  }
};

export const parseFromRelation = (info: string[]): FromRelation => {
  const [x, y] = info[2].split(',').map(Number);

  return {
    type: 'FROM',
    referenceNode: info[4],
    coordinates: { x, y },
  }
};

export const parseRelation = (info: string[]): Relation => {
  switch (info[2]) {
    case 'at':
      return parseAtRelation(info);
    case 'between':
      return parseBetweenRelation(info);
    default:
      return parseFromRelation(info);
  }
};

export const mapInputToInstructions = (input: string[]): Instructions =>
  input.reduce((instructions, line) => {
    const info = line.split(' ');
    const relation = parseRelation(info);
    instructions[info[0]] = relation;
    return instructions;
  }, {} as Instructions);

export const getCoordinatesOf = (instructions: Instructions, start: string): { x: number, y: number } => {
  const currentRelation = instructions[start];

  if (currentRelation.type === 'BETWEEN') {
    const [node1, node2] = currentRelation.referenceNodes;
    const { x: x1, y: y1 } = getCoordinatesOf(instructions, node1);
    const { x: x2, y: y2 } = getCoordinatesOf(instructions, node2);
    return { x: Math.floor((x1 + x2) / 2), y: Math.floor((y1 + y2) / 2) };
  }

  if (currentRelation.type === 'FROM') {
    const { x: fromX, y: fromY } = getCoordinatesOf(instructions, currentRelation.referenceNode);
    const { x, y } = currentRelation.coordinates;
    return { x: fromX + x, y: fromY + y };
  }

  return currentRelation.coordinates
};

export default function solve(): string {
  const input = readInput(new URL('../input', import.meta.url));
  const instructions = mapInputToInstructions(input);
  const { x, y } = getCoordinatesOf(instructions, 'SHOVEL');

  return `${x},${y}`;
}
