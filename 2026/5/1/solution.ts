import { readInput } from '../../../utils/readInput';

export const isNumberSetter = (button: string): boolean => !Number.isNaN(Number(button));
export const isNumberShifter = (button: string): boolean => button.includes('->');
export const isNumberDivider = (button: string): boolean => button.includes('/');
export const isNumberMultiplier = (button: string): boolean => button.includes('*');
export const isOctButton = (button: string): boolean => button === 'oct';
export const isBkspButton = (button: string): boolean => button === 'bksp';

export const applyButton = (currentValue: number, button: string): number => {
  if (isNumberSetter(button)) {
    if (currentValue === 0) {
      return Number(button);
    }
    return Number(`${currentValue}${button}`);
  }
  if (isNumberShifter(button)) {
    const [from, to] = button.split('->');
    return Number(currentValue.toString().replace(new RegExp(from, 'g'), to));
  }
  if (isNumberDivider(button)) {
    const divisor = Number(button.split('/')[1]);
    return Math.floor(currentValue / divisor);
  }
  if (isNumberMultiplier(button)) {
    const multiplier = Number(button.split('*')[1]);
    return currentValue * multiplier;
  }
  if (isOctButton(button)) {
    return Number(currentValue.toString(8));
  }
  if (isBkspButton(button)) {
    return Math.floor(currentValue / 10);
  }
  return currentValue;
}

/** Variations WITH repetition: n^k results, order matters, elements can repeat. */
export const variationsWithRepetition = (items: string[], k: number): string[][] => {
  const result: string[][] = [];
  const current: string[] = [];

  const walk = () => {
    if (current.length === k) {
      result.push([...current]);
      return;
    }
    for (const item of items) {
      current.push(item);
      walk();
      current.pop();
    }
  };

  if (k >= 0) {
    walk();
  }
  return result;
}

export const executeVariations = (variations: string[][]): number[] => {
  const results: number[] = [];

  for (const variation of variations) {
    let result = 0;
    for (const button of variation) {
      result = applyButton(result, button);
    }
    results.push(result);
  }

  return results;
}

export const sumUniqueNumbers = (numbers: number[]): number => {
  const uniqueNumbers = new Set(numbers);
  return Array.from(uniqueNumbers).reduce((sum, num) => sum + num, 0);
}

export const countPossibleNumbers = (microwaveInstructions: string): number => {
  const buttons = microwaveInstructions.split(' ').map((s) => s.replace(/[\[\]]/g, ''));

  const buttonVariations = variationsWithRepetition(buttons, 3);
  const resultNumbers = executeVariations(buttonVariations);

  return sumUniqueNumbers(resultNumbers);
}

export default function solve(): number {
  const input = readInput(new URL('../input', import.meta.url));
  const microwaveInstructions = input[0];

  return countPossibleNumbers(microwaveInstructions);
}
