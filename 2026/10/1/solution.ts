import { readInput } from '../../../utils/readInput';

const WALL = '#';
const ROBOT = '@';
const SHELTER = 'S';

type Position = { x: number; y: number };
type Movement = {
  /** Position where movement stopped */
  position: Position;
  /** Direction needed to get to position */
  direction: 'down' | 'up' | 'left' | 'right';
};

const breakToRegions = (input: string[]): string[][] =>
  input
    .join('\n')
    .split('\n\n')
    .map((region) => region.split('\n').filter(Boolean))
    .filter((region) => region.length > 0);

const OPPOSITE_DIRECTIONS = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
}


export const getPossibleMoves = (position: Position, prevPosition: Position, region: string[][]): Movement[] => {
  const positions: Movement[] = [];
  const { x, y } = position;
  const { x: prevX, y: prevY } = prevPosition;

  if (region[y - 1][x] !== WALL && !(y - 1 === prevY && x === prevX)) {
    positions.push({ direction: 'up', position: { x, y: y - 1 } });
  }
  if (region[y + 1][x] !== WALL && !(y + 1 === prevY && x === prevX)) {
    positions.push({ direction: 'down', position: { x, y: y + 1 } });
  }
  if (region[y][x - 1] !== WALL && !(y === prevY && x - 1 === prevX)) {
    positions.push({ direction: 'left', position: { x: x - 1, y } });
  }
  if (region[y][x + 1] !== WALL && !(y === prevY && x + 1 === prevX)) {
    positions.push({ direction: 'right', position: { x: x + 1, y } });
  }

  return positions;
};

export const findShelter = (robot: Position, region: string[][]): number => {
  /** List of possible movements from a crossroad. Will be shrinked as we navigate the maze */
  const crossroads: { position: Position, possibleMoves: Movement[] }[] = [];
  const movement: Movement[] = [];
  let currentPosition = robot;
  let prevPosition = robot;

  while (region[currentPosition.y][currentPosition.x] !== SHELTER) {
    const possibleMoves = getPossibleMoves(currentPosition, prevPosition, region);
    // can only go back
    if (possibleMoves.length === 0) {
      // return to the last crossroad and try another way
      const lastCrossroad = crossroads[crossroads.length - 1];
      const nextMove = lastCrossroad.possibleMoves.pop()!;
      // pop all the movements until position matches crossroads
      movement.splice(1 + movement.findIndex((movement) => movement.position.x === lastCrossroad.position.x && movement.position.y === lastCrossroad.position.y));
      // continue other way
      movement.push(nextMove);
      currentPosition = nextMove.position;
      prevPosition = lastCrossroad.position;
      // clean up exhausted crossroad
      if (!lastCrossroad.possibleMoves.length) {
        crossroads.pop();
      }
      continue;
    }
    // is on crossroad
    if (possibleMoves.length > 1) {
      const nextMove = possibleMoves.splice(0, 1)[0];
      crossroads.push({ position: currentPosition, possibleMoves });
      movement.push(nextMove);
      prevPosition = currentPosition;
      currentPosition = nextMove.position;
      continue;
    }
    // Only one way to go
    const nextMove = possibleMoves[0];
    movement.push(nextMove);
    prevPosition = currentPosition;
    currentPosition = nextMove.position;
  }
  return movement.length;
};

const searchRegion = (region: string[][]): number => {
  const robotPositions: Array<Position> = [];
  for (let y = 0; y < region.length; y++) {
    for (let x = 0; x < region[y].length; x++) {
      if (region[y][x] === '@') {
        robotPositions.push({ x, y });
      }
    }
  }
  let path = 0;
  for (const robot of robotPositions) {
    path += findShelter(robot, region);
  }
  return path;
};

export const sumRegions = (regions: string[][]): number => {
  const regionResults = regions.map((region) => searchRegion(region.map((line) => line.split(''))));
  return regionResults.reduce((total, regionResult) => total *= regionResult, 1);
}

export default function solve(): number {
  const input = readInput(new URL('../input', import.meta.url));
  const regions = breakToRegions(input);

  return sumRegions(regions);
}
