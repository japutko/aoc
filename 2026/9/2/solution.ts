import { readInput } from '../../../utils/readInput';
import {
  calculateReconstructionTime,
  CONNECTIONS_MAP,
  fillResolvableTiles,
  mapInputToTiles,
  type Tile,
} from '../1/solution';

type OpenTile = Exclude<Tile, { symbol: '#' }>;
type Directions = keyof OpenTile['neighbors'];
type TraceSymbol = keyof typeof CONNECTIONS_MAP;

// A possible connection between two adjacent tiles.
type Link = {
  ends: [Node, Node];
  state: 'unknown' | 'on' | 'off';
};

type Node = {
  tile: OpenTile;
  links: Partial<Record<Directions, Link>>;
};

type Board = {
  nodes: Node[];
  links: Link[];
  // Decided links in order, so wrong guesses can be undone.
  history: Link[];
};

const isOpen = (tile: Tile | null): tile is OpenTile => tile !== null && tile.symbol !== '#';

const getLinks = (node: Node): Link[] => Object.values(node.links);

const getOtherEnd = ({ ends }: Link, node: Node): Node => (ends[0] === node ? ends[1] : ends[0]);

const buildBoard = (tiles: Tile[][]): Board => {
  const nodes: Node[] = tiles.flat().filter(isOpen).map((tile) => ({ tile, links: {} }));
  const nodesByTile = new Map(nodes.map((node) => [node.tile, node]));
  const links: Link[] = [];

  // Only right and bottom, so each pair of tiles gets exactly one link.
  for (const node of nodes) {
    for (const [direction, opposite] of [['right', 'left'], ['bottom', 'top']] as const) {
      const neighbor = node.tile.neighbors[direction];
      if (!isOpen(neighbor)) continue;

      const other = nodesByTile.get(neighbor)!;
      const link: Link = { ends: [node, other], state: 'unknown' };
      node.links[direction] = link;
      other.links[opposite] = link;
      links.push(link);
    }
  }

  return { nodes, links, history: [] };
};

// Follows the connected links one tile further, without going back.
type Walker = { node: Node; cameBy: Link | null };

const step = ({ node, cameBy }: Walker): Walker | null => {
  const link = getLinks(node).find((item) => item.state === 'on' && item !== cameBy);
  return link ? { node: getOtherEnd(link, node), cameBy: link } : null;
};

// Floyd's tortoise and hare: they can only meet again if the path is a loop.
const findLoop = (start: Node): Node | null => {
  let tortoise: Walker = { node: start, cameBy: null };
  let hare: Walker = tortoise;

  for (;;) {
    const halfway = step(hare);
    const next = halfway && step(halfway);
    // The hare reached the end of the path, so it is not a loop.
    if (!next) return null;

    hare = next;
    tortoise = step(tortoise)!;
    if (tortoise.node === hare.node) return hare.node;
  }
};

const getLoopLength = (start: Node): number => {
  let walker = step({ node: start, cameBy: null })!;
  let length = 1;
  while (walker.node !== start) {
    walker = step(walker)!;
    length++;
  }
  return length;
};

// Every tile needs exactly two connections. Decides everything which follows
// from that, and returns false if the board cannot be completed anymore.
const propagate = (board: Board, queue: Node[]): boolean => {
  while (queue.length > 0) {
    const node = queue.pop()!;
    const links = getLinks(node);
    const on = links.filter((link) => link.state === 'on').length;
    const unknown = links.filter((link) => link.state === 'unknown');

    if (on > 2 || on + unknown.length < 2) return false;
    if (unknown.length === 0 || (on < 2 && on + unknown.length > 2)) continue;

    const state = on === 2 ? 'off' : 'on';
    // One link at a time, the node is checked again for the rest.
    if (!decide(board, unknown[0], state, queue)) return false;
    queue.push(node);
  }
  return true;
};

const decide = (board: Board, link: Link, state: 'on' | 'off', queue: Node[]): boolean => {
  link.state = state;
  board.history.push(link);
  queue.push(...link.ends);
  if (state === 'off') return true;

  // A loop is only allowed if it goes through every tile.
  const loop = findLoop(link.ends[0]);
  return !loop || getLoopLength(loop) === board.nodes.length;
};

const tryLink = (board: Board, link: Link, state: 'on' | 'off'): boolean => {
  const queue: Node[] = [];
  return decide(board, link, state, queue) && propagate(board, queue);
};

const undo = (board: Board, historyLength: number): void => {
  while (board.history.length > historyLength) {
    board.history.pop()!.state = 'unknown';
  }
};

// Tries both values of each unknown link. If one of them leads to a
// contradiction, the other one has to be correct.
const probe = (board: Board): boolean => {
  let progress = true;
  while (progress) {
    progress = false;
    for (const link of board.links) {
      for (const [state, opposite] of [['on', 'off'], ['off', 'on']] as const) {
        if (link.state !== 'unknown') break;

        const checkpoint = board.history.length;
        const isPossible = tryLink(board, link, state);
        undo(board, checkpoint);
        if (isPossible) continue;

        if (!tryLink(board, link, opposite)) return false;
        progress = true;
      }
    }
  }
  return true;
};

// Guesses a link when nothing more can be deduced, and backtracks if wrong.
const search = (board: Board): boolean => {
  if (!probe(board)) return false;

  const link = board.links.find((item) => item.state === 'unknown');
  if (!link) return true;

  for (const state of ['on', 'off'] as const) {
    const checkpoint = board.history.length;
    if (tryLink(board, link, state) && search(board)) return true;
    undo(board, checkpoint);
  }
  return false;
};

// Applies what part 1 already knows: the traces which have a shape.
const applyKnownTraces = (board: Board): boolean => {
  for (const { tile, links } of board.nodes) {
    if (tile.symbol === '.') continue;

    for (const [direction, isConnected] of Object.entries(CONNECTIONS_MAP[tile.symbol])) {
      const link = links[direction as Directions];
      if (!link) {
        if (isConnected) return false;
        continue;
      }
      const state = isConnected ? 'on' : 'off';
      if (link.state === 'unknown') {
        if (!decide(board, link, state, [])) return false;
      } else if (link.state !== state) {
        return false;
      }
    }
  }
  return propagate(board, [...board.nodes]);
};

const toTraceSymbol = ({ links }: Node): TraceSymbol => {
  const symbols = Object.keys(CONNECTIONS_MAP) as TraceSymbol[];
  return symbols.find((symbol) =>
    Object.entries(CONNECTIONS_MAP[symbol]).every(
      ([direction, isConnected]) =>
        (links[direction as Directions]?.state === 'on') === isConnected,
    ),
  )!;
};

// Fills in every broken tile, so that all traces form a single closed loop.
export const fillLoop = (tiles: Tile[][]): Tile[][] => {
  const board = buildBoard(tiles);
  if (!applyKnownTraces(board) || !search(board)) {
    throw new Error('The board cannot be repaired into a single loop');
  }

  for (const node of board.nodes) {
    const symbol = toTraceSymbol(node);
    // Mutate in place, so the neighbors referencing this tile see the change.
    Object.assign(node.tile, {
      symbol,
      connectingDirections: { ...CONNECTIONS_MAP[symbol] },
    });
  }

  return tiles;
};

export default function solve(): number {
  const input = readInput(new URL('../input', import.meta.url));
  const tiles = mapInputToTiles(input.map((line) => line.split('')));

  return fillLoop(fillResolvableTiles(tiles))
    .flat()
    .reduce((time, tile) => time + calculateReconstructionTime(tile), 0);
}
