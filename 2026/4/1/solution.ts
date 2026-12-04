import { readInput } from '../../../utils/readInput';

const isMatch = (letter1: string, letter2: string): boolean =>
  letter1 === letter2 || letter1 === '?' || letter2 === '?';

/**
 * Finds the minimum number of instructions needed to produce a given code.
 * It treats the code as a ribbon which overlaps itself after a certain number of rows.
 */
export const findMinInstructionsForCode = (code: string[]): number => {
  for (let rowsCount = 1; rowsCount < code.length; rowsCount++) {
    let rowsMatch = true;

    for (let row = 0; row < rowsCount; row++) {
      let color = '?';

      for (let index = row; index < code.length; index += rowsCount) {
        const letter = code[index];
        if (!isMatch(color, letter)) {
          rowsMatch = false;
          break;
        }
        if (letter !== '?') {
          color = letter;
        }
      }

      if (!rowsMatch) {
        break;
      }
    }

    if (rowsMatch) {
      return rowsCount;
    }
  }

  return code.length;
};

export const sumMinimalInstructions = (codes: string[][]): number =>
  codes.reduce((sum, code) => sum + findMinInstructionsForCode(code), 0);

export default function solve(): number {
  const input: string[] = readInput(new URL('../input', import.meta.url));
  const codes: string[][] = input.map((line) => Array.from(line.trim()));

  return sumMinimalInstructions(codes);
}
