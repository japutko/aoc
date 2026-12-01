import { readFileSync } from 'node:fs';

export function readInput(pathname: string | URL): string[] {
  const contents = readFileSync(pathname, 'utf8');

  if (contents === '') {
    return [];
  }

  const lines = contents.split(/\r?\n/);

  if (contents.endsWith('\n')) {
    lines.pop();
  }

  return lines;
}
