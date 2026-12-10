import { readInput } from '../../../utils/readInput';

type Position = { x: number; y: number };

type Directions = 'top' | 'bottom' | 'left' | 'right';
type TraceSymbol = '|' | '-' | 'F' | 'J' | 'L' | '7';

type Neighbors = Record<Directions, Tile | null>;

type Obstruction = {
  symbol: '#';
  position: Position;
};

type BrokenTile = {
  symbol: '.',
  neighbors: Neighbors;
  position: Position;
}

type Trace = {
  symbol: TraceSymbol;
  connectingDirections: Record<Directions, boolean>
  neighbors: Neighbors;
  position: Position;
};

export type Tile = Obstruction | BrokenTile | Trace;

const TIME_MAP: Record<TraceSymbol, number> = {
  '|': 2,
  '-': 3,
  'F': 5,
  '7': 7,
  'L': 11,
  'J': 13,
};
const Y_POSITION_FACTOR = 1;
const X_POSITION_FACTOR = 1000;

// Obstructions and still broken tiles are not printed, so they take no time.
export const calculateReconstructionTime = (tile: Tile): number => {
  if (tile.symbol === '#' || tile.symbol === '.') return 0;

  const { x, y } = tile.position;
  const positionFactor = 1 + x * X_POSITION_FACTOR + y * Y_POSITION_FACTOR;
  return TIME_MAP[tile.symbol] * positionFactor;
}

export const CONNECTIONS_MAP: Record<TraceSymbol, Record<Directions, boolean>> = {
  '|': { top: true, bottom: true, left: false, right: false },
  '-': { top: false, bottom: false, left: true, right: true },
  'F': { top: false, bottom: true, left: false, right: true },
  '7': { top: false, bottom: true, left: true, right: false },
  'L': { top: true, bottom: false, left: false, right: true },
  'J': { top: true, bottom: false, left: true, right: false },
};

const createEmptyNeighbors = (): Neighbors => ({
  top: null,
  bottom: null,
  left: null,
  right: null,
});

const createTile = (symbol: string, position: Position): Tile => {
  if (symbol === '#') {
    return { symbol, position };
  }
  if (symbol === '.') {
    return { symbol, position, neighbors: createEmptyNeighbors() };
  }
  const traceSymbol = symbol as TraceSymbol;
  return {
    symbol: traceSymbol,
    position,
    connectingDirections: { ...CONNECTIONS_MAP[traceSymbol] },
    neighbors: createEmptyNeighbors(),
  };
};

export const mapInputToTiles = (matrix: string[][]): Tile[][] => {
  const tiles = matrix.map((row, y) =>
    row.map((symbol, x) => createTile(symbol, { x, y })),
  );

  for (const tile of tiles.flat()) {
    if (tile.symbol === '#') continue;

    const { x, y } = tile.position;
    tile.neighbors.top = tiles[y - 1]?.[x] ?? null;
    tile.neighbors.bottom = tiles[y + 1]?.[x] ?? null;
    tile.neighbors.left = tiles[y][x - 1] ?? null;
    tile.neighbors.right = tiles[y][x + 1] ?? null;
  }

  return tiles;
}

const OPPOSITE_DIRECTIONS: Record<Directions, Directions> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
};

const DIRECTIONS = Object.keys(OPPOSITE_DIRECTIONS) as Directions[];

const isCorner = ({ neighbors }: BrokenTile): boolean =>
  (!neighbors.top || !neighbors.bottom) && (!neighbors.left || !neighbors.right);

// Could be connected: the neighbor is still unknown, or it is a trace pointing at us.
const canConnect = (tile: BrokenTile, direction: Directions): boolean => {
  const neighbor = tile.neighbors[direction];
  if (!neighbor || neighbor.symbol === '#') return false;
  if (neighbor.symbol === '.') return true;
  return neighbor.connectingDirections[OPPOSITE_DIRECTIONS[direction]];
};

// Has to be connected: the neighbor is a trace pointing at us.
const mustConnect = (tile: BrokenTile, direction: Directions): boolean =>
  tile.neighbors[direction]?.symbol !== '.' && canConnect(tile, direction);

const findTraceSymbol = (tile: BrokenTile): TraceSymbol | null => {
  const required = DIRECTIONS.filter((direction) => mustConnect(tile, direction));
  const possible = DIRECTIONS.filter((direction) => canConnect(tile, direction));
  // Either two neighbors already point here, or there are only two ways to go.
  const connections = required.length === 2 ? required : possible;
  if (connections.length !== 2) return null;

  const symbols = Object.keys(CONNECTIONS_MAP) as TraceSymbol[];
  return symbols.find((symbol) =>
    connections.every((direction) => CONNECTIONS_MAP[symbol][direction]),
  ) ?? null;
};

export const fillResolvableTiles = (tiles: Tile[][]): Tile[][] => {
  const brokenTilesQueue = tiles.flatMap((row) => row.filter((item) => item.symbol === '.'));
  // Corners first, they have the most walls around them.
  brokenTilesQueue.sort((a, b) => Number(isCorner(b)) - Number(isCorner(a)));

  // The queue grows while we iterate over it.
  for (const tile of brokenTilesQueue) {
    // The same tile can be queued more than once.
    if ((tile as Tile).symbol !== '.') continue;

    const symbol = findTraceSymbol(tile);
    if (!symbol) continue;

    // Mutate in place, so the neighbors referencing this tile see the change.
    const trace: Trace = Object.assign(tile, {
      symbol,
      connectingDirections: { ...CONNECTIONS_MAP[symbol] },
    });

    // Broken neighbors have new information now, so check them again.
    for (const neighbor of Object.values(trace.neighbors)) {
      if (neighbor?.symbol === '.') brokenTilesQueue.push(neighbor);
    }
  }

  return tiles;
};

export default function solve(): number {
  const input = readInput(new URL('../input', import.meta.url));
  const matrix = input.map((line) => line.split(''));
  const tiles = mapInputToTiles(matrix);
  const repairedTiles = fillResolvableTiles(tiles);

  return repairedTiles
    .flat()
    .reduce((time, tile) => time + calculateReconstructionTime(tile), 0);
}
