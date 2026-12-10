import { toLines } from '../../lib/parse-input';
import { timing } from '../../lib/timing';

const SIGNAL_TO_PRINT_TIME_MICROSECOND: Record<string, number> = {
  '|': 2,
  '-': 3,
  F: 5,
  '7': 7,
  L: 11,
  J: 13,
};

function calculatePrintTime(signal: string, x: number, y: number) {
  const base = SIGNAL_TO_PRINT_TIME_MICROSECOND[signal];
  if (!base) {
    throw new Error('Invalid signal', { cause: signal });
  }

  return base * (1 + x + y * 1000);
}

function part1(map: string[][]) {
  // assuming the input is always a square, because the samples given and even real input are sqaures.
  const max = map.length - 1;

  // Always set 4 corners to the corner signals
  map[0][0] = 'F';
  map[0][max] = '7';
  map[max][0] = 'L';
  map[max][max] = 'J';

  return map.reduce((accum, line, lineIdx) => {
    const subtotal = line.reduce((lineAccum, signal, signalIdx) => {
      if (signal === '.' || signal === '#') {
        return lineAccum;
      }

      return lineAccum + calculatePrintTime(signal, lineIdx, signalIdx);
    }, 0);
    return accum + subtotal;
  }, 0);
}

function part2(_input: string[]) {}

function go(): void {
  timing('task', () => {
    const input = timing('parse-input', () => toLines('./samples/sample2.txt'));

    timing('part 1', () => {
      const map = input.map((line) => line.split(''));
      const part1Result = part1(map);
      console.log('PART 1: ', part1Result);
    });

    timing('part 2', () => {
      const part2Result = part2(input);
      console.log('PART 2: ', part2Result);
    });
  });
}

go();
