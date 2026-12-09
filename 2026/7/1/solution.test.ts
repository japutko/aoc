import { describe, expect, it } from 'vitest';
import solve, {
  getCoordinatesOf,
  mapInputToInstructions,
  parseAtRelation,
  parseBetweenRelation,
  parseFromRelation,
  parseRelation,
} from './solution';

const example = [
  'A is at 10606,13707',
  'B is +17,-161 from A',
  'C is -91,+60 from D',
  'E is at 10379,13888',
  'G is +0,-0 from H',
  'SHOVEL is between F and C',
  'F is at 9960,13817',
  'D is between E and B',
];

describe('solution', () => {
  describe('#parseAtRelation', () => {
    it('parses absolute coordinates', () => {
      expect(parseAtRelation('A is at 10606,13707'.split(' '))).toEqual({
        type: 'AT',
        coordinates: { x: 10606, y: 13707 },
      });
    });
  });

  describe('#parseBetweenRelation', () => {
    it('parses the two reference nodes', () => {
      expect(parseBetweenRelation('SHOVEL is between F and C'.split(' '))).toEqual({
        type: 'BETWEEN',
        referenceNodes: ['F', 'C'],
      });
    });
  });

  describe('#parseFromRelation', () => {
    it('parses a mixed-sign offset', () => {
      expect(parseFromRelation('B is +17,-161 from A'.split(' '))).toEqual({
        type: 'FROM',
        referenceNode: 'A',
        coordinates: { x: 17, y: -161 },
      });
    });

    it('parses a negative x and positive y offset', () => {
      expect(parseFromRelation('C is -91,+60 from D'.split(' '))).toEqual({
        type: 'FROM',
        referenceNode: 'D',
        coordinates: { x: -91, y: 60 },
      });
    });
  });

  describe('#parseRelation', () => {
    it('dispatches "at" lines to an AT relation', () => {
      expect(parseRelation('E is at 10379,13888'.split(' '))).toEqual({
        type: 'AT',
        coordinates: { x: 10379, y: 13888 },
      });
    });

    it('dispatches "between" lines to a BETWEEN relation', () => {
      expect(parseRelation('D is between E and B'.split(' '))).toEqual({
        type: 'BETWEEN',
        referenceNodes: ['E', 'B'],
      });
    });

    it('dispatches offset lines to a FROM relation', () => {
      expect(parseRelation('B is +17,-161 from A'.split(' '))).toEqual({
        type: 'FROM',
        referenceNode: 'A',
        coordinates: { x: 17, y: -161 },
      });
    });
  });

  describe('#mapInputToInstructions', () => {
    it('keys every instruction by its location name', () => {
      const instructions = mapInputToInstructions(example);

      expect(Object.keys(instructions).sort()).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'SHOVEL']);
    });

    it('maps each line to the right relation', () => {
      const instructions = mapInputToInstructions(example);

      expect(instructions.A).toEqual({ type: 'AT', coordinates: { x: 10606, y: 13707 } });
      expect(instructions.B).toEqual({
        type: 'FROM',
        referenceNode: 'A',
        coordinates: { x: 17, y: -161 },
      });
      expect(instructions.D).toEqual({ type: 'BETWEEN', referenceNodes: ['E', 'B'] });
      expect(instructions.SHOVEL).toEqual({ type: 'BETWEEN', referenceNodes: ['F', 'C'] });
    });

    it('returns no instructions for empty input', () => {
      expect(mapInputToInstructions([])).toEqual({});
    });
  });

  describe('#getCoordinatesOf', () => {
    const instructions = mapInputToInstructions(example);

    it('returns the coordinates of a known location', () => {
      expect(getCoordinatesOf(instructions, 'A')).toEqual({ x: 10606, y: 13707 });
      expect(getCoordinatesOf(instructions, 'F')).toEqual({ x: 9960, y: 13817 });
    });

    it('resolves an offset from a known location', () => {
      expect(getCoordinatesOf(instructions, 'B')).toEqual({ x: 10623, y: 13546 });
    });

    it('resolves the midpoint between two locations', () => {
      expect(getCoordinatesOf(instructions, 'D')).toEqual({ x: 10501, y: 13717 });
    });

    it('resolves an offset from a location that is itself derived', () => {
      expect(getCoordinatesOf(instructions, 'C')).toEqual({ x: 10410, y: 13777 });
    });

    it('finds the SHOVEL by following the instructions', () => {
      expect(getCoordinatesOf(instructions, 'SHOVEL')).toEqual({ x: 10185, y: 13797 });
    });
  });

  describe('#solve', () => {
    it('returns the correct coordinates', () => {
      expect(solve()).toBe('14998,12951');
    });
  });
});
