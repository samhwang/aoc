import { toLines } from '../../lib/parse-input';

const ORDER = 'roygbv';

function step(from: string, to: string): number {
  const fromIdx = ORDER.indexOf(from);
  const toIdx = ORDER.indexOf(to);
  if (fromIdx === -1 || toIdx === -1) {
    return 0;
  }
  const distance = (toIdx - fromIdx + ORDER.length) % ORDER.length;
  return distance === 0 ? ORDER.length : distance;
}

function part1(input: string) {
  // Start at the 'r' waypoint, how far does the program take?
  let currentWaypoint = 'r';
  let distance = 0;
  for (const instruction of input) {
    distance += step(currentWaypoint, instruction);
    currentWaypoint = instruction;
  }
  return distance;
}

function part2(input: string) {
  // Rearrange the program so that it will go the longest distance.
  // Do it greedy: arrange the instructions in descending step distance from 'r'.
  const counts = new Map<string, number>();
  for (const char of input) {
    counts.set(char, (counts.get(char) ?? 0) + 1);
  }

  let instruction = '';
  for (const char of 'rvbgyo') {
    instruction += char.repeat(counts.get(char) ?? 0);
  }
  return part1(instruction);
}

function part2Math(input: string) {
  // Sort by descending distance from 'r' (r,v,b,g,y,o): every step costs 6,
  // except a total shortfall of 6 - d, where d is the distance from 'r' to the
  // closest other char present (d = 6 if only 'r's, so no shortfall).
  let closest = ORDER.length;
  for (const char of input) {
    const distance = ORDER.indexOf(char);
    if (distance > 0) closest = Math.min(closest, distance);
  }
  return 6 * input.length - (ORDER.length - closest);
}

function go(): void {
  console.time('task');

  console.time('parse-input');
  const input = toLines('./input.txt');
  console.timeEnd('parse-input');

  console.time('part 1');
  const res1 = part1(input[0]);
  console.log('PART 1: ', res1);
  console.timeEnd('part 1');

  console.time('part 2');
  const res2 = part2(input[0]);
  console.log('PART 2: ', res2);
  console.timeEnd('part 2');

  console.time('part 2 math');
  const res2Math = part2Math(input[0]);
  console.log('PART 2 math: ', res2Math);
  console.timeEnd('part 2 math');

  console.timeEnd('task');
}

go();
