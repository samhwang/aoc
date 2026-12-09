import { toLines } from '../../lib/parse-input';
import { timing } from '../../lib/timing';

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
  timing('task', () => {
    const input = timing('parse-input', () => toLines('./input.txt'));

    timing('part 1', () => console.log('PART 1: ', part1(input)));

    timing('part 2', () => console.log('PART 2: ', part2(input)));
  });
}

go();
