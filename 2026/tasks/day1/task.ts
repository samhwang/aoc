import { toLines } from '../../lib/parse-input';

type OccurenceRecord = { id: string; count: number };

function buildOccurenceMap(input: string[]): OccurenceRecord[] {
  const occurenceMap: { id: string; count: number }[] = [];
  for (const id of input) {
    const record = occurenceMap.find((r) => r.id === id);
    if (!record) {
      occurenceMap.push({ id, count: 1 });
      continue;
    }
    record.count = record.count + 1;
  }
  return occurenceMap;
}

function part1(occurenceMap: OccurenceRecord[]) {
  // Identify the 3 most common IDs in the list, then multiply them together.
  const top3 = occurenceMap.toSorted((x, y) => y.count - x.count).slice(0, 3);
  const result = top3.reduce((accum, r) => accum * Number.parseInt(r.id, 10), 1);
  return result;
}

function part2(occurenceMap: OccurenceRecord[]) {
  // Identify the 3 least common IDs in the list, then multiply them together.
  const top3 = occurenceMap.toSorted((x, y) => x.count - y.count).slice(0, 3);
  const result = top3.reduce((accum, r) => accum * Number.parseInt(r.id, 10), 1);
  return result;
}

function go(): void {
  console.time('task');

  console.time('parse-input');
  const input = toLines('./input.txt');
  console.timeEnd('parse-input');

  console.time('build-occurence-map');
  const occurenceMap = buildOccurenceMap(input);
  console.timeEnd('build-occurence-map');

  console.time('part 1');
  const res1 = part1(occurenceMap);
  console.log('PART 1: ', res1);
  console.timeEnd('part 1');

  console.time('part 2');
  const res2 = part2(occurenceMap);
  console.log('PART 2: ', res2);
  console.timeEnd('part 2');

  console.timeEnd('task');
}

go();
