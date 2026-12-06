import { toLines } from '../../lib/parse-input';

function buildMap(lines: string[]): Map<number, Set<number>> {
  return lines.reduce((map, line) => {
    const [startText, neighborsText] = line.split('-');
    const start = Number.parseInt(startText, 10);
    const neighbors = neighborsText.split(',').map((num) => Number.parseInt(num, 10));
    neighbors.forEach((n) => {
      const fromStartSet = map.get(start) ?? new Set<number>();
      fromStartSet.add(n);
      map.set(start, fromStartSet);

      const fromEndSet = map.get(n) ?? new Set<number>();
      fromEndSet.add(start);
      map.set(n, fromEndSet);
    });
    return map;
  }, new Map<number, Set<number>>());
}

function getMapCorners(map: Map<number, Set<number>>): number[] {
  const corners: number[] = [];
  map.forEach((neighbors, node) => {
    // Assuming this graph always form a square grid, a corner will always only have 2 neighbors.
    if (neighbors.size === 2) {
      corners.push(node);
    }
  });
  return corners;
}

function part1(map: Map<number, Set<number>>, corners: number[]): number {
  // BFS from the corners. The last point to be visited should be the center.
  const queue = corners;
  const visitedPoints = new Set<number>(queue);
  for (let i = 0; i < queue.length; i++) {
    const point = queue[i];
    for (const neighbor of map.get(point)!) {
      if (!visitedPoints.has(neighbor)) {
        visitedPoints.add(neighbor);
        queue.push(neighbor);
      }
    }
  }
  const lastPoint = queue.at(-1);
  if (!lastPoint) {
    throw new Error('Center not found??');
  }
  return lastPoint;
}

type Coordinates = { x: number, y: number };

function part2(map: Map<number, Set<number>>, corners: number[]) {
  // pick a corner, try to find 1 of the remaining 3 => that's 1 edge.
  const previous: Record<number, number> = {}
  let queue = [corners[0]];
  let visitedPoints = new Set<number>(queue);
  let end = 0;

  for (let i = 0; i < queue.length; i++) {
    const point = queue[i];
    if (corners.slice(1).includes(point)) {
      end = point;
      break;
    }

    for (const neighbor of map.get(point)!) {
      if (!visitedPoints.has(neighbor)) {
        previous[neighbor] = point;
        visitedPoints.add(neighbor);
        queue.push(neighbor);
      }
    }
  }

  // build out grid coordinates
  queue = [end];
  visitedPoints = new Set<number>(queue);
  let y = 0;
  const _positions: { id: number, coordinates: Coordinates }[] = [
    { id: 1, coordinates: { x: 47, y: 30 }},
    { id: 2, coordinates: { x: 29, y: 59 }},
    { id: 3, coordinates: { x: 56, y: 35 }},
  ]

  for (let i = 0; i < queue.length; i++) {
    let x = 0;
    const point = queue[i];
    let currentX = point;
    if (y === 0) {
      // do { } while (previous[currentX])
    }
  }
}

function go(): void {
  console.time('task');

  console.time('parse-input');
  const input = toLines('./input.txt');
  const map = buildMap(input);
  const corners = getMapCorners(map);
  console.timeEnd('parse-input');

  console.time('part 1');
  const res1 = part1(map, corners);
  console.log('PART 1: ', res1);
  console.timeEnd('part 1');

  console.time('part 2');
  const res2 = part2(map, corners);
  console.log('PART 2: ', res2);
  console.timeEnd('part 2');

  console.timeEnd('task');
}

go();
