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
  const queue = [...corners];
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

type Coordinates = { x: number; y: number };

// Known positions of lights 1, 2 and 3 in the target coordinate system.
const REFERENCE_POSITIONS: [Coordinates, Coordinates, Coordinates] = [
  { x: 47, y: 30 },
  { x: 29, y: 59 },
  { x: 56, y: 35 },
];
const SAMPLE_REFERENCE_POSITIONS: [Coordinates, Coordinates, Coordinates] = [
  { x: 11, y: 20 },
  { x: 10, y: 22 },
  { x: 12, y: 20 },
]
function getReferencePositions(isSample: boolean) {
  return isSample ? SAMPLE_REFERENCE_POSITIONS : REFERENCE_POSITIONS
}

const LIGHT_TO_FIND = 2026;

function part2(map: Map<number, Set<number>>, corners: number[]): string {
  // pick a corner, try to find 1 of the remaining 3 => that's 1 edge.
  const previous = new Map<number, number>();
  const queue = [corners[0]];
  const visitedPoints = new Set<number>(queue);
  let end = 0;

  for (let i = 0; i < queue.length; i++) {
    const point = queue[i];
    if (corners.slice(1).includes(point)) {
      end = point;
      break;
    }

    for (const neighbor of map.get(point)!) {
      if (!visitedPoints.has(neighbor)) {
        previous.set(neighbor, point);
        visitedPoints.add(neighbor);
        queue.push(neighbor);
      }
    }
  }

  // Now we have an edge between corners[0] and end, build out grid coordinates
  // row by row, always stepping to the first unseen neighbour of each row's left edge.
  const positions = new Map<number, Coordinates>();
  const rowStarts = [end];
  const seen = new Set<number>(rowStarts);

  for (let y = 0; y < rowStarts.length; y++) {
    const rowStart = rowStarts[y];
    let current = rowStart;
    let x = 0;

    if (y === 0) {
      // Walk the known edge back to the other corner.
      while (true) {
        positions.set(current, { x, y });
        seen.add(current);
        x++;
        const prev = previous.get(current);
        if (prev === undefined) break;
        current = prev;
      }
    } else {
      // Walk right while the next node already has 2 seen neighbours (its left and above).
      while (current !== 0) {
        positions.set(current, { x, y });
        seen.add(current);
        x++;
        current = [...map.get(current)!].find((neighbor) => !seen.has(neighbor) && [...map.get(neighbor)!].filter((n) => seen.has(n)).length === 2) ?? 0;
      }
    }

    // The row below starts under this row's left edge node.
    const nextRowStart = [...map.get(rowStart)!].find((neighbor) => !seen.has(neighbor));
    if (nextRowStart !== undefined) {
      rowStarts.push(nextRowStart);
    }
  }

  type Transformation = (p: Coordinates) => Coordinates;
  const clockwise: Transformation = (p) => ({ x: p.y, y: -p.x });
  const reflectX: Transformation = (p) => ({ x: -p.x, y: p.y });
  const reflectY: Transformation = (p) => ({ x: p.x, y: -p.y });
  const transformations: Transformation[] = [
    (p) => p,
    clockwise,
    (p) => clockwise(clockwise(p)),
    (p) => clockwise(clockwise(clockwise(p))),
    reflectX,
    reflectY,
    (p) => reflectX(clockwise(p)),
    (p) => reflectY(clockwise(p)),
  ];

  const at = (id: number): Coordinates => positions.get(id)!;
  const referencePositions = getReferencePositions(false);

  for (const transformation of transformations) {
    const one = transformation(at(1));
    const dx = referencePositions[0].x - one.x;
    const dy = referencePositions[0].y - one.y;
    const place = (p: Coordinates): Coordinates => {
      const transformed = transformation(p);
      return { x: transformed.x + dx, y: transformed.y + dy };
    };

    const two = place(at(2));
    const three = place(at(3));
    if (
      two.x === referencePositions[1].x &&
      two.y === referencePositions[1].y &&
      three.x === referencePositions[2].x &&
      three.y === referencePositions[2].y
    ) {
      const found = place(at(LIGHT_TO_FIND));
      return `${found.x},${found.y}`;
    }
  }

  throw new Error('No matching orientation found');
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
