import { toLines } from '../../lib/parse-input';

function onlyQuestionMarks(barcode: string): boolean {
  return barcode === ''.padEnd(barcode.length, '?');
}

function part1(barcodes: string[]) {
  // Find the shortest repeating pattern to replicate each line
  // For any '?' char, fill in with whatever color you can, as long
  // as it can be combined into a repeating pattern.
  return barcodes.reduce((accum, line) => {
    if (onlyQuestionMarks(line)) {
      return accum + 1;
    }

    if (!line.includes('?')) {
      // All strings, no '?', find the shortest repeating pattern
      let minInstructions = 0;
      const max = Math.round(line.length / 2);
      for (let i = 0; i < max; i++) {
        for (let j = 0; j < max - i; j++) {
          if (line[i] === line[j]) {
            minInstructions += 1
          }
        }
      }

      return accum;
    }

    return accum;
  }, 0)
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
