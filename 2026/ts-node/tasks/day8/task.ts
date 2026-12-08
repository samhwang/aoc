import { toLines } from '../../lib/parse-input';

type Condition = {
  seed: string;
  start: number;
  length: number;
};
function parseInputCondition(input: string[]): Condition {
  const [line1, line2, line3] = input;
  return {
    seed: line1.split(' ')[1],
    start: Number.parseInt(line2.split(' ')[2], 10),
    length: Number.parseInt(line3.split(' ')[2], 10),
  };
}

function part1Naive({ seed, start, length }: Condition): string {
  // simple solution: repeat the string and step until it reachs over start + length, then we pick out the password.
  // this will simply not work for part 2, since it will take 5eva.
  let extendedSeed = seed;
  let step = 1;
  let pick = 0;
  while (extendedSeed.length < start + length) {
    const toAppend = extendedSeed
      .slice(pick, pick + step)
      .split('')
      .toReversed()
      .join('');
    extendedSeed += toAppend;
    step++;
    pick++;
  }
  return extendedSeed.slice(start - 1, start - 1 + length);
}

function charAt(seed: string, index: number): string {
  const seedLength = seed.length;
  let currentIndex = index;

  // Virtual string = seed + appended blocks (same as part1Naive: step=1,pick=0; append reverse(slice(pick,pick+step)); step++;pick++).
  // So block k (k = step) has length k, copies source [k-1 .. 2*k-2] in reverse, and starts at index seedLength + k*(k-1)/2.
  // Walk backward: find block k containing currentIndex, map its offset back to source index, repeat until inside seed.
  while (currentIndex >= seedLength) {
    const n = currentIndex - seedLength;
    const step = Math.floor((1 + Math.sqrt(1 + 8 * n)) / 2); // block k (size k) from quadratic: k*(k-1)/2 <= n
    const blockStart = seedLength + (step * (step - 1)) / 2;
    const offset = currentIndex - blockStart;
    const pick = 2 * step - 2 - offset; // reverse-map: source[k-1 + (k-1-offset)]
    currentIndex = pick;
  }

  return seed[currentIndex];
}

function part1({ seed, start, length }: Condition): string {
  let password = '';
  for (let offset = 0; offset < length; offset++) {
    password += charAt(seed, start - 1 + offset);
  }
  return password;
}

function part2({ seed, start, length }: Condition): string {
  return part1({
    seed,
    start: start + 100000000000000,
    length,
  });
}

function go(): void {
  console.time('task');

  console.time('parse-input');
  const input = toLines('./input.txt');
  const condition = parseInputCondition(input);
  console.timeEnd('parse-input');

  console.time('part 1 naive');
  const res1naive = part1Naive(condition);
  console.log('PART 1: ', res1naive);
  console.timeEnd('part 1 naive');

  console.time('part 1');
  const res1 = part1(condition);
  console.log('PART 1: ', res1);
  console.timeEnd('part 1');

  console.time('part 2');
  const res2 = part2(condition);
  console.log('PART 2: ', res2);
  console.timeEnd('part 2');

  console.timeEnd('task');
}

go();
