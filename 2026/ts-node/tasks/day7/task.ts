import { toLines } from '../../lib/parse-input';

type Coordinates = { x: number; y: number };

function extractCoordinates(line: string): Coordinates {
  const [x, y] = line.match(/-?\d+/g)!.map(Number);
  return { x, y };
}

function extractVector(line: string): Coordinates & { from: string } {
  const [x, y] = line.match(/[-+]\d+/g)!.map(Number);
  const [, from] = line.match(/[A-Z]+/g)!;
  return { x, y, from };
}

function applyVector(point: Coordinates, vector: Coordinates): Coordinates {
  return { x: point.x + vector.x, y: point.y + vector.y };
}

function extractBothEnds(line: string): [string, string] {
  const [, from, to] = line.match(/[A-Z]+/g)!;
  return [from, to];
}

function findBetweenPoint(from: Coordinates, to: Coordinates): Coordinates {
  return { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
}

function formatCoordinates({ x, y }: Coordinates) {
  return `${x},${y}`;
}

function part1(input: string[]): string {
  // There are 3 instruction shapes: "at", "from" and "between".
  // Resolve backwards from SHOVEL, caching each name so the DAG is walked once.
  const byName = new Map(input.map((line) => [line.match(/^([A-Z]+) is/)![1], line]));
  const cache = new Map<string, Coordinates>();

  const resolve = (name: string): Coordinates => {
    let progress = true;
    while (!cache.has(name) && progress) {
      progress = false;
      for (const [current, line] of byName) {
        if (cache.has(current)) {
          continue;
        }

        let coordinates: Coordinates | undefined;
        if (line.includes('between')) {
          const [from, to] = extractBothEnds(line);
          const a = cache.get(from);
          const b = cache.get(to);
          if (a && b) {
            coordinates = findBetweenPoint(a, b);
          }
        } else if (line.includes('from')) {
          const { from, ...vector } = extractVector(line);
          const point = cache.get(from);
          if (point) {
            coordinates = applyVector(point, vector);
          }
        } else {
          coordinates = extractCoordinates(line);
        }

        if (coordinates) {
          cache.set(current, coordinates);
          progress = true;
        }
      }
    }

    const result = cache.get(name);
    if (!result) {
      throw new Error(`Unable to resolve ${name}`);
    }
    return result;
  };

  return formatCoordinates(resolve('SHOVEL'));
}

function part2(_input: string[]) {}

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
