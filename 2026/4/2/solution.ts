import { readInput } from '../../../utils/readInput';
import { findMinInstructionsForCode } from '../1/solution';

export default function solve(): number {
  const input: string[] = readInput(new URL('../input', import.meta.url));
  const code = input.flatMap((line) => Array.from(line.trim()));

  return findMinInstructionsForCode(code);
}
