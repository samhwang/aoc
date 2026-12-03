import { toLines } from '../../lib/parse-input';

const order = 'roygbv';

function step(from: string, to: string): number {
  const fromIdx = order.indexOf(from);
  const toIdx = order.indexOf(to);
  if (fromIdx === -1 || toIdx === -1) {
    return 0;
  }
  const distance = (toIdx - fromIdx + order.length) % order.length;
  return distance === 0 ? order.length : distance;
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

  console.timeEnd('task');
}

go();
