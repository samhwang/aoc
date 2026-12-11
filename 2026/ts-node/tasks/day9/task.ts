import { toLines } from '../../lib/parse-input';
import { timing } from '../../lib/timing';

type Coordinates = { x: number; y: number };

const SIGNAL_TO_PRINT_TIME_MICROSECOND: Record<string, number> = {
  '|': 2,
  '-': 3,
  F: 5,
  '7': 7,
  L: 11,
  J: 13,
};

function formatCoordinates({ x, y }: Coordinates): string {
  return `${x},${y}`;
}

function getNeighborTypes(
  { x, y }: Coordinates,
  map: Map<string, string>,
  max: number
): {
  up: string;
  left: string;
  down: string;
  right: string;
} {
  const [up, down, left, right] = [
    { x: x - 1, y },
    { x: x + 1, y },
    { x, y: y - 1 },
    { x, y: y + 1 },
  ].map((point) => {
    const key = formatCoordinates(point);
    const signal = map.get(key);
    if (!signal || signal === '#') {
      return 'blocked';
    }

    if (signal === '.') {
      return 'open'
    }


  });
}

function calculatePrintTime(signal: string, x: number, y: number) {
  const base = SIGNAL_TO_PRINT_TIME_MICROSECOND[signal];
  if (!base) {
    throw new Error('Invalid signal', { cause: signal });
  }

  return base * (1 + x + y * 1000);
}

function buildBoard(map: Map<string, string>, max: number) {
  let changesMade = true;
  while (changesMade) {
    // Assume no changes are made
    changesMade = false;

    for (let x = 0; x < max; x++) {
      for (let y = 0; y < max; y++) {
        const key = formatCoordinates({ x, y });
        const point = map.get(key);

        if (point !== '.') {
          // already filled, skipping...
          continue;
        }
      }
    }
  }
}

function part1(grid: string[][]) {
  // assuming the input is always a square, because the samples given and even real input are sqaures.
  const max = grid.length - 1;

  // Always set 4 corners to the corner signals
  grid[0][0] = 'F';
  grid[0][max] = '7';
  grid[max][0] = 'L';
  grid[max][max] = 'J';

  const map = new Map<string, string>();
  grid.forEach((row, x) => {
    row.forEach((signal, y) => {
      map.set(formatCoordinates({ x, y }), signal);
    });
  });

  buildBoard(map, max);

  return grid.reduce((accum, line, lineIdx) => {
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
