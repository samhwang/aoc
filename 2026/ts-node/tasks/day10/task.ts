import { toLines } from '../../lib/parse-input';
import { timing } from '../../lib/timing';

type Coordinates = { x: number; y: number };
type Region = { grid: string[]; robots: Coordinates[]; shelters: Coordinates[] };

function findAll(line: string, char: string): number[] {
  const regex = new RegExp(char, 'g');
  const matches = [...line.matchAll(regex)];
  const indexes = matches.map((m) => m.index);
  return indexes;
}

function parseRegions(input: string[]): Region[] {
  const sections: string[][] = [];
  let currentSection: string[] = [];
  for (const line of input) {
    if (line.length === 0) {
      sections.push(currentSection);
      currentSection = [];
      continue;
    }

    currentSection.push(line);
  }
  if (currentSection.length > 0) {
    sections.push(currentSection);
  }

  return sections.map((section) => {
    const robots: Coordinates[] = [];
    const shelters: Coordinates[] = [];

    for (let lineIdx = 0; lineIdx < section.length; lineIdx++) {
      const line = section[lineIdx];

      const hasAt = line.includes('@');
      if (line.length === 0 || (!line.includes('S') && !line.includes('@'))) {
        continue;
      }

      if (hasAt) {
        const indexes = findAll(line, '@');
        for (const y of indexes) {
          robots.push({ x: lineIdx, y } satisfies Coordinates);
        }
        continue;
      }

      const indexes = findAll(line, 'S');
      for (const y of indexes) {
        shelters.push({ x: lineIdx, y } satisfies Coordinates);
      }
    }

    return {
      robots,
      shelters,
      grid: section,
    } satisfies Region;
  });
}

function formatCoordinates(point: Coordinates): string {
  return `${point.x},${point.y}`;
}

function findShortestPath(robot: Coordinates, shelter: Coordinates, grid: string[]): number {
  const queue: { point: Coordinates; steps: number }[] = [{ point: robot, steps: 0 }];
  const target = formatCoordinates(shelter);
  const start = formatCoordinates(robot);
  const visitedNodes = new Set<string>([start]);
  let finalSteps = -1;

  for (let i = 0; i < queue.length; i++) {
    const { point, steps } = queue[i];
    if (formatCoordinates(point) === target) {
      finalSteps = steps;
      break;
    }

    const { x, y } = point;
    const neighbors: Coordinates[] = [
      { x: x + 1, y },
      { x: x - 1, y },
      { x, y: y + 1 },
      { x, y: y - 1 },
    ];
    for (const neighbor of neighbors) {
      const outboundX = neighbor.x < 0 || neighbor.x >= grid.length;
      const outboundY = neighbor.y < 0 || neighbor.y >= grid[0].length;
      if (outboundX || outboundY) {
        continue;
      }

      if (grid[neighbor.x][neighbor.y] === '#') {
        continue;
      }

      const neighborKey = formatCoordinates(neighbor);
      if (visitedNodes.has(neighborKey)) {
        continue;
      }

      visitedNodes.add(neighborKey);
      queue.push({
        point: neighbor,
        steps: steps + 1,
      });
    }
  }

  if (finalSteps < 0) {
    throw new Error('Path not found!');
  }

  return finalSteps;
}

function part1(input: string[]) {
  // Parse the map, find sections, then find the robots and shelters in each section
  // For each robot, find the shortest path to the corresponding shelter.
  //   Assumptions:
  //   - The number of robots always matches the number of shelters
  //   - The puzzle already put them into separate sections together, so we can always assume robots[0] will go to shelters[0]
  //   - There will never be a robot and shelter on the same line in the puzzle input.
  // Multiply the values together, job done.
  const regions = parseRegions(input);

  return regions.reduce((accum, region) => {
    const { robots, shelters, grid } = region;
    const minInstructions = robots.reduce((subtotal, robot, robotIdx) => {
      return subtotal + findShortestPath(robot, shelters[robotIdx], grid);
    }, 0);
    return accum * minInstructions;
  }, 1);
}

function part2(_input: string[]) {}

function go(): void {
  timing('task', () => {
    const input = timing('parse-input', () => toLines('./input.txt'));

    timing('part 1', () => console.log('PART 1: ', part1(input)));

    timing('part 2', () => console.log('PART 2: ', part2(input)));
  });
}

go();
