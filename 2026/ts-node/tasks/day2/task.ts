import { toLines } from '../../lib/parse-input';
import { timing } from '../../lib/timing';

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
  timing('task', () => {
    const input = timing('parse-input', () => toLines('./input.txt'));

    timing('part 1', () => console.log('PART 1: ', part1(input[0])));

    timing('part 2', () => console.log('PART 2: ', part2(input[0])));

    timing('part 2 math', () => console.log('PART 2 math: ', part2Math(input[0])));
  });
}

go();
