import { toLines } from '../../lib/parse-input';

type Coordinates = { x: number; y: number };

function buildMap(input: string[]): Coordinates[] {
  return input.reduce((map, line, lineIndex) => {
    const indexes = line
      .split('')
      .map((char, index) => (char === '.' ? undefined : index))
      .filter((value) => value !== undefined);
    indexes.forEach((idx) => {
      map.push({ x: idx, y: lineIndex });
    });
    return map;
  }, [] as Coordinates[]);
}

function hasPoint(map: Coordinates[], point: Coordinates): boolean {
  return !!map.find((tree) => tree.x === point.x && tree.y === point.y);
}

// given the starting point, it can form a valid square if the remaining 3 corners can be found within the map.
function isValidSquare(map: Coordinates[], point: Coordinates, size: number): boolean {
  const hasBottomLeft = hasPoint(map, { x: point.x, y: point.y + size });
  const hasTopRight = hasPoint(map, { x: point.x + size, y: point.y });
  const hasBottomRight = hasPoint(map, { x: point.x + size, y: point.y + size });
  return hasBottomLeft && hasTopRight && hasBottomRight;
}

// Count how many squares can be formed within the input parameter.
function part1(map: Coordinates[], max: number) {
  return map.reduce((accum, point) => {
    let numSquares = 0;
    for (let i = 1; i < max - point.x; i++) {
      if (isValidSquare(map, point, i)) {
        numSquares += 1;
      }
    }

    return accum + numSquares;
  }, 0);
}

function getCornerFromVector(point: Coordinates, vector: Coordinates): Coordinates {
  return { x: point.x + vector.x, y: point.y + vector.y };
}

// With 2 points and an edge, try to turn it 90 degrees to see if it can find the other 2 corners in the map
// to form a square.
function isValidSquareIncludingRotated(map: Coordinates[], point1: Coordinates, point2: Coordinates): boolean {
  const firstEdgeVector = { x: point2.x - point1.x, y: point2.y - point1.y };
  const rotatedEdgeVector = { x: -firstEdgeVector.y, y: firstEdgeVector.x };

  const cornerNextToFirstPoint = getCornerFromVector(point1, rotatedEdgeVector);
  const cornerNextToSecondPoint = getCornerFromVector(point2, rotatedEdgeVector);

  return hasPoint(map, cornerNextToFirstPoint) && hasPoint(map, cornerNextToSecondPoint);
}

function part2(map: Coordinates[]) {
  let numSquares = 0;

  for (let index1 = 0; index1 < map.length; index1++) {
    for (let index2 = index1 + 1; index2 < map.length; index2++) {
      const point1 = map[index1];
      const point2 = map[index2];
      if (isValidSquareIncludingRotated(map, point1, point2)) {
        numSquares += 1;
      }
    }
  }

  // each square is tested via 2 parallel pairs of sides (because a square has 4 sides, duh)
  // Each pair gets tested in 1 direction, and only 1 side of each pair can turn into
  // the square (i.e. it can reach the other 2 corners of the square), the other will turn away.
  return numSquares / 2;
}

function go(): void {
  console.time('task');

  console.time('parse-input');
  const input = toLines('./input.txt');
  console.timeEnd('parse-input');

  // Assuming input is always a square, so max X = max Y
  const max = input.length;

  console.time('build-map');
  const map = buildMap(input);
  console.timeEnd('build-map');

  console.time('part 1');
  const res1 = part1(map, max);
  console.log('PART 1: ', res1);
  console.timeEnd('part 1');

  console.time('part 2');
  const res2 = part2(map);
  console.log('PART 2: ', res2);
  console.timeEnd('part 2');

  console.timeEnd('task');
}

go();
