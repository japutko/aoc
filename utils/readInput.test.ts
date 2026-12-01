import { mkdtempSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readInput } from './readInput';

describe('readInput', (): void => {
  let directory: string;
  let pathname: string;

  beforeEach((): void => {
    directory = mkdtempSync(join(tmpdir(), 'aoc-read-input-'));
    pathname = join(directory, 'input');
    writeFileSync(pathname, '');
  });

  afterEach((): void => {
    unlinkSync(pathname);
    rmdirSync(directory);
  });

  it.each([
    ['', []],
    ['one', ['one']],
    ['one\ntwo\n', ['one', 'two']],
    ['one\r\n\r\ntwo\r\n', ['one', '', 'two']],
    ['one\n\n', ['one', '']],
  ])('reads %j as lines', (contents, expected): void => {
    writeFileSync(pathname, contents);

    expect(readInput(pathname)).toEqual(expected);
  });

  it('reads a file URL independently of the working directory', (): void => {
    writeFileSync(pathname, 'one\ntwo\n');

    expect(readInput(pathToFileURL(pathname))).toEqual(['one', 'two']);
  });

  it('propagates file read errors', (): void => {
    expect((): string[] => readInput(join(directory, 'missing'))).toThrow();
  });
});
