import { toLines } from '../../lib/parse-input';

function part1(barcodes: string[]) {
  // Find the shortest repeating pattern to replicate each line
  // For any '?' char, fill in with whatever color you can, as long
  // as it can be combined into a repeating pattern.
  let totalInstructions = 0;
  barcodes.forEach((line) => {
    for (let i = 1; i <= line.length; i++) {
      let patternFound = true;
      const pattern: string[] = Array(i).fill('');
      for (let j = 0; j < line.length; j++) {
        const char = line[j];
        if (char === '?') {
          continue;
        }

        const index = j % i;
        if (pattern[index] === '') {
          pattern[index] = char;
        } else if (pattern[index] !== char) {
          patternFound = false;
          break;
        }
      }
      if (patternFound) {
        // first valid i is the shortest pattern
        totalInstructions += i;
        break;
      }
    }
  });

  return totalInstructions;
}

function part2(barcodes: string[]) {
  const oneLine = [barcodes.join('')];
  return part1(oneLine);
}

function go(): void {
  console.time('task');

  console.time('parse-input');
  const input = toLines('./input.txt');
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
