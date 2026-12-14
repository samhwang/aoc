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

type Neighbors = { up: PointType; down: PointType; left: PointType; right: PointType };
function getNeighborTypes({ x, y }: Coordinates, map: Map<string, string>, max: number): Neighbors {
  const [up, down, left, right] = (
    [
      { x: x - 1, y, direction: 'up' },
      { x: x + 1, y, direction: 'down' },
      { x, y: y - 1, direction: 'left' },
      { x, y: y + 1, direction: 'right' },
    ] as Array<Coordinates & { direction: Direction }>
  ).map((point): PointType => {
    if (point.x < 0 || point.x > max || point.y < 0 || point.y > max) {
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

type Adjust = (neighbors: Neighbors, position: Coordinates, map: Map<string, string>) => Neighbors;

const STEP: Record<Direction, [number, number]> = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
const EXITS: Record<string, Direction[]> = {
  '|': ['up', 'down'],
  '-': ['left', 'right'],
  L: ['up', 'right'],
  J: ['up', 'left'],
  F: ['down', 'right'],
  '7': ['down', 'left'],
};

// Follow the chain of traces to the free spot at its far end.
function backtrackToEnd(map: Map<string, string>, start: Coordinates, from: Coordinates): Coordinates | undefined {
  let current = start;
  let previous = from;
  let value = map.get(formatCoordinates(current));
  while (value && EXITS[value]) {
    const next = EXITS[value].map((d) => ({ x: current.x + STEP[d][0], y: current.y + STEP[d][1] })).find((p) => p.x !== previous.x || p.y !== previous.y)!;
    previous = current;
    current = next;
    value = map.get(formatCoordinates(current));
  }
  return value === '.' ? current : undefined;
}

// Part 2 only: joining a chain to its own far end would close a small loop, so treat that side as blocked.
const avoidClosedLoop: Adjust = (neighbors, position, map) => {
  const directions = Object.keys(STEP) as Direction[];
  const count = (type: PointType) => directions.filter((d) => neighbors[d] === type).length;
  if (count('connect') !== 1 || count('open') !== 2 || count('blocked') !== 1) {
    return neighbors;
  }

  const neighborAt = (d: Direction) => ({ x: position.x + STEP[d][0], y: position.y + STEP[d][1] });
  const connectDirection = directions.find((d) => neighbors[d] === 'connect')!;
  const end = backtrackToEnd(map, neighborAt(connectDirection), position);
  if (!end) return neighbors;

  const loopDirection = directions.find((d) => neighbors[d] === 'open' && neighborAt(d).x === end.x && neighborAt(d).y === end.y);
  return loopDirection ? { ...neighbors, [loopDirection]: 'blocked' } : neighbors;
};

function buildBoard(map: Map<string, string>, max: number, adjust: Adjust = (neighbors) => neighbors) {
  let changesMade = true;
  while (changesMade) {
    // Assume no changes are made
    changesMade = false;

    for (let x = 0; x <= max; x++) {
      for (let y = 0; y <= max; y++) {
        const key = formatCoordinates({ x, y });
        const point = map.get(key);

        if (point !== '.') {
          // already filled, skipping...
          continue;
        }

        const { up, left, down, right } = adjust(getNeighborTypes({ x, y }, map, max), { x, y }, map);

        // Guess what possible traces to add
        // if a spot is between 2 connectable traces (and nothing else connects), then connect them.
        // if a spot has 2 blocked sides, then the trace must use the other 2 sides.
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
          possibilities.push('7');
        }

        if ((downConnect && rightConnect && !upConnect && !leftConnect) || (!downBlocked && !rightBlocked && upBlocked && leftBlocked)) {
          possibilities.push('F');
        }

        if ((upConnect && downConnect && !leftConnect && !rightConnect) || (!upBlocked && !downBlocked && leftBlocked && rightBlocked)) {
          possibilities.push('|');
        }

        if ((leftConnect && rightConnect && !upConnect && !downConnect) || (!leftBlocked && !rightBlocked && upBlocked && downBlocked)) {
          possibilities.push('-');
        }

        // If a possibility is found, apply it, set changes made to true
        if (possibilities.length === 1) {
          changesMade = true;
          map.set(key, possibilities[0]);
        }
      }
    }
  }
}

function solve(grid: string[][], adjust?: Adjust) {
  // assuming the input is always a square, because the samples given and even real input are sqaures.
  const max = grid.length - 1;

  const map = new Map<string, string>();
  grid.forEach((row, x) => {
    row.forEach((signal, y) => {
      map.set(formatCoordinates({ x, y }), signal);
    });
  });

  buildBoard(map, max, adjust);

  // rebuild the map back into the grid
  grid.forEach((row, x) => {
    row.forEach((_, y) => {
      row[y] = map.get(formatCoordinates({ x, y }))!;
    });
  });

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

function part1(grid: string[][]) {
  return solve(grid);
}

function part2(grid: string[][]) {
  return solve(grid, avoidClosedLoop);
}

function go(): void {
  timing('task', () => {
    const input = timing('parse-input', () => toLines('./input.txt'));

    timing('part 1', () => {
      const map = input.map((line) => line.split(''));
      const part1Result = part1(map);
      console.log('PART 1: ', part1Result);
    });

    timing('part 2', () => {
      const map = input.map((line) => line.split(''));
      const part2Result = part2(map);
      console.log('PART 2: ', part2Result);
    });
  });
}

go();
