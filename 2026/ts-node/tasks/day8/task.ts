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

function part1({ seed, start, length }: Condition): string {
  // simple solution: repeat the string and step until it reachs over start + length, then we pick out the password.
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

function part2({ seed, start, length }: Condition): string {
  //...but clearly, that approach doesn't work really well for part 2, since
  // it will run forever and possibly run out of memory pretty quick to store that
  // repeating string in memory.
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
