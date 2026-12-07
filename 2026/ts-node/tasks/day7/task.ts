import { toLines } from '../../lib/parse-input';

type Coordinates = { x: number; y: number };

function extractCoordinates(line: string): Coordinates {
  const matches = line.matchAll(/\d+/g);
  const [x, y] = [...matches].map((m) => Number.parseInt(m[0], 10));
  return { x, y };
}

function extractVector(line: string): Coordinates {
  const matches = line.matchAll(/-\d+|\+\d+/g);
  const [x, y] = [...matches].map((m) => Number.parseInt(m[0], 10));
  return { x, y };
}

function _extractBothEnds(_line: string): [string, string] {
  return ['', '']
}

function part1(input: string[]): string {
  // There are 3 distinct patterns:
  // - "at" => exact coordinates
  // - "from" => relative coordinates from 1 defined point
  // - "between" => exactly halfway between the 2 points
  //
  // So the strategy here is work backwards from the SHOVEL line,
  // find the known points first then find the unknown points.

  const shovelIsLine = input.find((l) => l.includes('SHOVEL is'))!;

  // Lucky case: SHOVEL is at ...
  if (shovelIsLine.includes('at')) {
    const { x, y } = extractCoordinates(shovelIsLine);
    return `${x},${y}`;
  }

  const fromLine = input.find((l) => l.includes('from'))!;
  extractVector(fromLine);

  return '';
}

function part2(_input: string[]) {}

function go(): void {
  console.time('task');

  console.time('parse-input');
  const input = toLines('./sample.txt');
  console.timeEnd('parse-input');

  console.time('part 1');
  const res1 = part1(input);
  console.log('PART 1: ', res1);
  console.timeEnd('part 1');

  console.time('part 2');
  const res2 = part2(input);
  console.log('PART 2: ', res2);
  console.timeEnd('part 2');

  console.timeEnd('task');
}

go();
