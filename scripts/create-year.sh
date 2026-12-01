#!/usr/bin/env bash

set -euo pipefail

repo_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
year="$(date +%Y)"

create_solution_if_missing() {
  local file_path="$1"

  if [[ ! -s "$file_path" ]]; then
    cat > "$file_path" <<'EOF'
import { readInput } from '../../../utils/readInput';

export default function solve(): string[] {
  return readInput(new URL('../input', import.meta.url));
}
EOF
  fi
}

create_test_if_missing() {
  local file_path="$1"

  if [[ ! -s "$file_path" ]]; then
    cat > "$file_path" <<'EOF'
import { describe, it } from 'vitest';

describe('solution', () => {
  it.todo('implements the puzzle solution');
});
EOF
  fi
}

for day in {1..12}; do
  day_dir="$repo_root/$year/$day"
  mkdir -p "$day_dir/1" "$day_dir/2"
  create_solution_if_missing "$day_dir/1/solution.ts"
  create_test_if_missing "$day_dir/1/solution.test.ts"
  create_solution_if_missing "$day_dir/2/solution.ts"
  create_test_if_missing "$day_dir/2/solution.test.ts"
done

printf 'Created or verified Advent of Code structure for %s.\n' "$year"
