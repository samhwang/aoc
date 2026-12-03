import { toLines } from '../../lib/parse-input';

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
  console.time('task');

  console.time('parse-input');
  const input = toLines('./input.txt');
  console.timeEnd('parse-input');

  console.time('build-occurrence-map');
  const counts = buildOccurrenceMap(input);
  console.timeEnd('build-occurrence-map');

  console.time('part 1');
  const res1 = part1(counts);
  console.log('PART 1: ', res1);
  console.timeEnd('part 1');

  console.time('part 2');
  const res2 = part2(counts);
  console.log('PART 2: ', res2);
  console.timeEnd('part 2');

  console.timeEnd('task');
}

go();
