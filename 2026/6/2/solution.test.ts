import { describe, expect, it } from 'vitest';
import { instructionsToGrid } from '../1/solution';
import solve, {
  alignGridToShif,
  applyTransformToNode,
  buildGrid,
  findPositionOf,
  mapDistancesFrom,
  solveGridTransform,
} from './solution';

// 4--9--2
// |  |  |
// 1--6--5
// |  |  |
// 3--8--7
const example3x3 = ['7-8', '6-9,8', '1-4,6', '5-7,6,2', '9-2,4', '3-1', '8-3'];

describe('solution', () => {
  describe('#mapDistancesFrom', () => {
    it('measures the number of wires from the start light', () => {
      const distances = mapDistancesFrom(4, instructionsToGrid(example3x3));

      expect(distances.get(4)).toBe(0);
      expect(distances.get(6)).toBe(2);
      expect(distances.get(7)).toBe(4);
      expect(distances.size).toBe(9);
    });
  });

  describe('#buildGrid', () => {
    it('places every light on a unique cell of a square', () => {
      const grid = buildGrid(instructionsToGrid(example3x3));
      const cells = new Set([...grid.values()].map(({ x, y }) => `${x},${y}`));

      expect(grid.size).toBe(9);
      expect(cells.size).toBe(9);
      for (const { x, y } of grid.values()) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(2);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(2);
      }
    });

    it('places connected lights one step apart', () => {
      const graph = instructionsToGrid(example3x3);
      const grid = buildGrid(graph);

      for (const [node, neighbors] of graph) {
        for (const neighbor of neighbors) {
          const a = grid.get(node)!;
          const b = grid.get(neighbor)!;
          expect(Math.abs(a.x - b.x) + Math.abs(a.y - b.y)).toBe(1);
        }
      }
    });
  });

  describe('#alignGridToShif', () => {
    it('translates every light by the shift', () => {
      const grid = new Map([
        [1, { x: 0, y: 0 }],
        [2, { x: 2, y: 1 }],
      ]);

      expect(alignGridToShif(grid, { x: 10, y: 20 })).toEqual(
        new Map([
          [1, { x: 10, y: 20 }],
          [2, { x: 12, y: 21 }],
        ]),
      );
    });
  });

  describe('#solveGridTransform', () => {
    it('finds the identity when points already match', () => {
      const points = [
        { x: 0, y: 0 },
        { x: 2, y: 1 },
        { x: 1, y: 2 },
      ];

      expect(solveGridTransform(points, points)).toEqual({
        rotation: 0,
        flip: false,
        translate: { x: 0, y: 0 },
      });
    });

    it('finds a pure translation', () => {
      const P = [
        { x: 0, y: 0 },
        { x: 2, y: 1 },
        { x: 1, y: 2 },
      ];
      const Q = P.map(({ x, y }) => ({ x: x + 5, y: y - 3 }));

      expect(solveGridTransform(P, Q)).toEqual({
        rotation: 0,
        flip: false,
        translate: { x: 5, y: -3 },
      });
    });

    it('throws when no orientation fits', () => {
      const P = [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
        { x: 2, y: 0 },
      ];
      const Q = [
        { x: 0, y: 0 },
        { x: 5, y: 0 },
        { x: 9, y: 0 },
      ];

      expect(() => solveGridTransform(P, Q)).toThrow();
    });
  });

  describe('#applyTransformToNode', () => {
    it('applies translation as well as rotation/flip', () => {
      const transform = { rotation: 0 as const, flip: false, translate: { x: 5, y: -3 } };

      expect(applyTransformToNode({ x: 1, y: 1 }, transform)).toEqual({ x: 6, y: -2 });
    });

    it('maps the puzzle example so that light 7 ends up at 12,22', () => {
      const grid = buildGrid(instructionsToGrid(example3x3));
      const transform = solveGridTransform(
        [grid.get(1)!, grid.get(2)!, grid.get(3)!],
        [
          { x: 11, y: 20 },
          { x: 10, y: 22 },
          { x: 12, y: 20 },
        ],
      );

      expect(applyTransformToNode(grid.get(7)!, transform)).toEqual({ x: 12, y: 22 });
    });

    it('maps lights 1, 2 and 3 onto the requested coordinates', () => {
      const grid = buildGrid(instructionsToGrid(example3x3));
      const targets = [
        { x: 11, y: 20 },
        { x: 10, y: 22 },
        { x: 12, y: 20 },
      ];
      const transform = solveGridTransform([1, 2, 3].map((id) => grid.get(id)!), targets);

      [1, 2, 3].forEach((id, i) => {
        expect(applyTransformToNode(grid.get(id)!, transform)).toEqual(targets[i]);
      });
    });
  });

  describe('#solve', () => {
    it('returns the correct answer', () => {
      expect(solve()).toMatch('35,57');
    });
  });
});
