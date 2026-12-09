import { readInput } from '../../../utils/readInput';
import { parseRelation } from '../1/solution';

type Coords = { x: number, y: number };

// One term of an equation, e.g. "-1 * R"
type Term = { unknownIndex: number, coefficient: number };

// "sum of terms = knownValue", solved separately for x and y
type Equation = { terms: Term[], knownValue: Coords };

// Row of the matrix: one coefficient per unknown location, then the known x and the known y
type MatrixRow = Float64Array;

const ALMOST_ZERO = 1e-6;

// Gives every location name a number, so it can be used as a matrix column.
const createUnknownIndexer = () => {
  const indexByName = new Map<string, number>();

  const indexOf = (name: string): number => {
    if (!indexByName.has(name)) {
      indexByName.set(name, indexByName.size);
    }
    return indexByName.get(name)!;
  };

  return { indexByName, indexOf };
};

// Turns one input line into an equation over the unknown locations:
//   "Z is at 5,7"        ->  Z = (5,7)
//   "Z is +2,-1 from R"  ->  Z - R = (2,-1)
//   "Z is between A and B" -> 2Z - A - B = (0,0)
const lineToEquation = (line: string, indexOf: (name: string) => number): Equation => {
  const words = line.split(' ');
  const locationName = words[0];
  const relation = parseRelation(words);

  if (relation.type === 'AT') {
    return {
      terms: [{ unknownIndex: indexOf(locationName), coefficient: 1 }],
      knownValue: relation.coordinates,
    };
  }

  if (relation.type === 'FROM') {
    return {
      terms: [
        { unknownIndex: indexOf(locationName), coefficient: 1 },
        { unknownIndex: indexOf(relation.referenceNode), coefficient: -1 },
      ],
      knownValue: relation.coordinates,
    };
  }

  const [firstEnd, secondEnd] = relation.referenceNodes;
  return {
    terms: [
      { unknownIndex: indexOf(locationName), coefficient: 2 },
      { unknownIndex: indexOf(firstEnd), coefficient: -1 },
      { unknownIndex: indexOf(secondEnd), coefficient: -1 },
    ],
    knownValue: { x: 0, y: 0 },
  };
};

const equationToMatrixRow = ({ terms, knownValue }: Equation, unknownCount: number): MatrixRow => {
  const row = new Float64Array(unknownCount + 2);
  terms.forEach(({ unknownIndex, coefficient }) => { row[unknownIndex] += coefficient; });
  row[unknownCount] = knownValue.x;
  row[unknownCount + 1] = knownValue.y;
  return row;
};

// Finds the row (at or below `fromRow`) with the largest value in this column.
// Picking the largest keeps rounding errors small.
const findStrongestRow = (matrix: MatrixRow[], fromRow: number, column: number): number => {
  let strongestRow = fromRow;
  for (let row = fromRow + 1; row < matrix.length; row++) {
    if (Math.abs(matrix[row][column]) > Math.abs(matrix[strongestRow][column])) {
      strongestRow = row;
    }
  }
  return strongestRow;
};

// Scales the pivot row so its pivot value becomes 1
const normalizeRow = (pivotRow: MatrixRow, pivotColumn: number): void => {
  const pivotValue = pivotRow[pivotColumn];
  for (let column = pivotColumn; column < pivotRow.length; column++) {
    pivotRow[column] /= pivotValue;
  }
};

// Subtracts a multiple of the pivot row so the pivot column becomes 0 in every other row
const clearColumnInOtherRows = (matrix: MatrixRow[], pivotRowIndex: number, pivotColumn: number): void => {
  const pivotRow = matrix[pivotRowIndex];

  matrix.forEach((row, rowIndex) => {
    const multiple = row[pivotColumn];
    if (rowIndex === pivotRowIndex || Math.abs(multiple) < ALMOST_ZERO) {
      return;
    }
    for (let column = pivotColumn; column < row.length; column++) {
      row[column] -= multiple * pivotRow[column];
    }
  });
};

// Gauss-Jordan elimination. Afterwards each unknown that could be pinned down has its own row:
// "1 * thatUnknown = value", plus possibly leftover terms for unknowns it still depends on.
// Returns, for every unknown, the row it ended up in (or undefined if it has no row).
const eliminate = (matrix: MatrixRow[], unknownCount: number): (number | undefined)[] => {
  const rowOfUnknown: (number | undefined)[] = new Array(unknownCount).fill(undefined);
  let nextFreeRow = 0;

  for (let column = 0; column < unknownCount && nextFreeRow < matrix.length; column++) {
    const strongestRow = findStrongestRow(matrix, nextFreeRow, column);
    if (Math.abs(matrix[strongestRow][column]) < ALMOST_ZERO) {
      continue; // nothing constrains this unknown
    }

    [matrix[nextFreeRow], matrix[strongestRow]] = [matrix[strongestRow], matrix[nextFreeRow]];
    normalizeRow(matrix[nextFreeRow], column);
    clearColumnInOtherRows(matrix, nextFreeRow, column);

    rowOfUnknown[column] = nextFreeRow;
    nextFreeRow++;
  }

  return rowOfUnknown;
};

// An unknown is fully determined when its row mentions no other unknown
const isFullyDetermined = (row: MatrixRow, unknownIndex: number, unknownCount: number): boolean => {
  for (let column = 0; column < unknownCount; column++) {
    if (column !== unknownIndex && Math.abs(row[column]) > ALMOST_ZERO) {
      return false;
    }
  }
  return true;
};

// Every line is a linear equation over the unknown locations, and a location can be described
// by several lines. Walking the references can't combine them, so solve the whole system at once.
// Returns only the locations the equations pin down to a single value.
export const resolveAllCoords = (input: string[]): Map<string, Coords> => {
  const { indexByName, indexOf } = createUnknownIndexer();

  const equations = input.map((line) => lineToEquation(line, indexOf));
  const unknownCount = indexByName.size;
  const matrix = equations.map((equation) => equationToMatrixRow(equation, unknownCount));

  const rowOfUnknown = eliminate(matrix, unknownCount);

  const resolved = new Map<string, Coords>();
  indexByName.forEach((unknownIndex, name) => {
    const rowIndex = rowOfUnknown[unknownIndex];
    if (rowIndex === undefined) {
      return;
    }

    const row = matrix[rowIndex];
    if (isFullyDetermined(row, unknownIndex, unknownCount)) {
      resolved.set(name, { x: Math.round(row[unknownCount]), y: Math.round(row[unknownCount + 1]) });
    }
  });

  return resolved;
};

export default function solve(): string {
  const input = readInput(new URL('../input', import.meta.url));
  const { x, y } = resolveAllCoords(input).get('X') || {};

  return `${x},${y}`;
}
