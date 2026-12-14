import { toLines } from '../../lib/parse-input';
import { timing } from '../../lib/timing';

type Coordinates = { x: number; y: number };
type Direction = 'up' | 'down' | 'left' | 'right';
type PointType = 'blocked' | 'open' | 'connect';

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
  up: PointType;
  left: PointType;
  down: PointType;
  right: PointType;
} {
  const [up, down, left, right] = (
    [
      { x: x - 1, y, direction: 'up' },
      { x: x + 1, y, direction: 'down' },
      { x, y: y - 1, direction: 'left' },
      { x, y: y + 1, direction: 'right' },
    ] as Array<Coordinates & { direction: Direction }>
  ).map((point): PointType => {
    if (point.x < 0 || point.x >= max || point.y < 0 || point.y >= max) {
      return 'blocked';
    }

    const key = formatCoordinates(point);
    const signal = map.get(key);
    if (!signal || signal === '#') {
      return 'blocked';
    }

    if (signal === '.') {
      return 'open';
    }

    if (point.direction === 'up') {
      if (signal === '|' || signal === '7' || signal === 'F') {
        return 'connect';
      } else {
        return 'blocked';
      }
    }

    if (point.direction === 'down') {
      if (signal === '|' || signal === 'L' || signal === 'J') {
        return 'connect';
      } else {
        return 'blocked';
      }
    }

    if (point.direction === 'left') {
      if (signal === '-' || signal === 'L' || signal === 'F') {
        return 'connect';
      } else {
        return 'blocked';
      }
    }

    if (point.direction === 'right') {
      if (signal === '-' || signal === 'J' || signal === '7') {
        return 'connect';
      } else {
        return 'blocked';
      }
    }

    return 'blocked';
  });

  return { up, down, left, right };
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

        const { up, left, down, right } = getNeighborTypes({ x, y }, map, max);

        // Guess what possible traces to add
        // if a spot is between 2 connectable traces, then connect them.
        // if a spot is between 2 blocked traces, then add a connect trace in the opposite direction.
        const possibilities: string[] = [];
        const upConnect = up === 'connect';
        const upBlocked = up === 'blocked';
        const downConnect = down === 'connect';
        const downBlocked = down === 'blocked';
        const leftConnect = left === 'connect';
        const leftBlocked = left === 'blocked';
        const rightConnect = right === 'connect';
        const rightBlocked = right === 'blocked';

        if ((upConnect && rightConnect && !leftConnect && !downConnect) || (!upBlocked && !rightBlocked && leftBlocked && downBlocked)) {
          possibilities.push('L');
        }

        if ((upConnect && leftConnect && !rightConnect && !downConnect) || (!upBlocked && !leftBlocked && rightBlocked && downBlocked)) {
          possibilities.push('J');
        }

        if ((downConnect && leftConnect && !upConnect && !rightConnect) || (!downBlocked && !leftBlocked && upBlocked && rightBlocked)) {
          possibilities.push('7')
        }

        if ((downConnect && rightConnect && !upConnect && !leftConnect) || (!downBlocked && !rightBlocked && upBlocked && leftBlocked)) {
          possibilities.push('F')
        }

        if ((upConnect && downConnect && !leftConnect && !rightConnect) || (!upBlocked && !downBlocked && leftBlocked && rightBlocked)) {
          possibilities.push('|')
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
