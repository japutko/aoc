# Advent of Code solutions

Install dependencies with `npm install`. Write puzzle solutions in TypeScript and
add unit tests in files named `*.test.ts`.

- `npm run scaffold:year` creates the current year's day 1–12 folders, each with
  part 1/2 folders containing solution and test files. It does not create
  `input` or `puzzle.md`; download those into the day folder with `aoc-cli`.
  Missing or empty solution files get a `solve()` stub that reads `../input`;
  missing or empty test files get a placeholder pending test. Existing non-empty
  files are left untouched.
- `npm test` runs the unit tests once.
- `npm run test:watch` reruns tests as files change.
- `npm run typecheck` checks TypeScript types.
- `npm run lint` checks the code with ESLint, including type-aware TypeScript rules.
- `npm run format` formats TypeScript and project configuration files with Prettier.
- `npm run format:check` checks formatting without changing files.

TypeScript 7 is used for type checking. ESLint uses the TypeScript 6 compatibility
API via the `typescript` package alias because TypeScript 7 does not yet expose the
compiler API required by typescript-eslint.
Type-aware ESLint rules complement, but do not replace, `npm run typecheck`,
which reports TypeScript compiler errors.

Use [aoc-cli](https://github.com/scarvalhojr/aoc-cli) to read puzzle descriptions,
download puzzle inputs, submit answers, and check your Advent of Code progress.
Install it with Homebrew (`brew install scarvalhojr/tap/aoc-cli`) or follow its
upstream installation instructions. It requires your Advent of Code session
cookie; keep that cookie outside this repository.

Use `readInput(pathname)` from `utils/readInput.ts` to read a UTF-8 input file
into an array of lines. Relative paths are resolved from the current working
directory.

To read an input file next to a solution independently of the working directory,
use `readInput(new URL('../input', import.meta.url))` inside that solution.

The layout is `YEAR/DAY/{input,puzzle.md,1,2}`. Put each part's `solution.ts`
and `solution.test.ts` in its numbered folder. Use
[aoc-cli](https://github.com/scarvalhojr/aoc-cli) to download puzzle data into
the day folder.
