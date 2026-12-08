import { describe, expect, it } from 'vitest';
import solve, { findACorner, findCenter, instructionsToGrid } from './solution';

// 17--4--22--9--1
//  |  |   |  |  |
// 12--25--6--19--14
//  |  |   |  |  |
//  3--20--11--8--23
//  |  |   |  |  |
// 15--7--24--2--18
//  |  |   |  |  |
// 10--21--5--16--13
const example5x5 = [
  '17-4,12',
  '4-22,25',
  '22-9,6',
  '9-1,19',
  '1-14',
  '12-25,3',
  '25-6,20',
  '6-19,11',
  '19-14,8',
  '14-23',
  '3-20,15',
  '20-11,7',
  '11-8,24',
  '8-23,2',
  '23-18',
  '15-7,10',
  '7-24,21',
  '24-2,5',
  '2-18,16',
  '18-13',
  '10-21',
  '21-5',
  '5-16',
  '16-13',
];

describe('solution', () => {
  describe('#instructionsToGrid', () => {
    it('treats connections as undirected', () => {
      const grid = instructionsToGrid(example5x5);

      for (const [node, neighbors] of grid) {
        for (const neighbor of neighbors) {
          expect(grid.get(neighbor)?.has(node)).toBe(true);
        }
      }
    });

    it('builds the adjacency map', () => {
      const grid = instructionsToGrid(example5x5);

      expect(grid.size).toBe(25);
      expect(grid.get(11)).toEqual(new Set([6, 20, 8, 24]));
      expect(grid.get(17)).toEqual(new Set([4, 12]));
    });
  });

  describe('#findACorner', () => {
    it('finds a corner', () => {
      const corner = findACorner(instructionsToGrid(example5x5));

      expect(corner).toBe(17);
    });
  });

  describe('#findCenter', () => {
    it('finds the middle light', () => {
      expect(findCenter(example5x5)).toBe(11);
    });
  });

  describe('#solve', () => {
    it('returns the correct answer', () => {
      expect(solve()).toBe(1142);
    });
  });
});
