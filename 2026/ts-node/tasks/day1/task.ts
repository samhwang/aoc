import { toLines } from '../../lib/parse-input';
import { timing } from '../../lib/timing';

function buildOccurrenceMap(input: string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const id of input) {
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return counts;
}

function calculate(counts: Map<string, number>, descending: boolean): number {
  const ids = [...counts.keys()].toSorted((x, y) => {
    const byCount = (counts.get(y) ?? 0) - (counts.get(x) ?? 0);
    return (descending ? byCount : -byCount) || x.localeCompare(y);
  });

  return ids.slice(0, 3).reduce((accum, id) => accum * Number.parseInt(id, 10), 1);
}

function part1(counts: Map<string, number>) {
  // Identify the 3 most common IDs in the list, then multiply them together.
  return calculate(counts, true);
}

function part2(counts: Map<string, number>) {
  // Identify the 3 least common IDs in the list, then multiply them together.
  return calculate(counts, false);
}

function go(): void {
  timing('task', () => {
    const input = timing('parse-input', () => toLines('./input.txt'));

    const counts = timing('build-occurrence-map', () => buildOccurrenceMap(input));

    timing('part 1', () => console.log('PART 1: ', part1(counts)));

    timing('part 2', () => console.log('PART 2: ', part2(counts)));
  });
}

go();
