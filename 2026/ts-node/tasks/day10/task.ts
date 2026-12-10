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

function formatState(robots: Coordinates[]): string {
  return robots.map(formatCoordinates).join('|');
}

function findShortestPath(grid: string[], start: Coordinates, targets: Set<string>): number {
  // BFS to find the shortest path from start to any target.
  const queue: { point: Coordinates; steps: number }[] = [{ point: start, steps: 0 }];
  const visitedNodes = new Set<string>([formatCoordinates(start)]);

  for (let i = 0; i < queue.length; i++) {
    const { point, steps } = queue[i];
    if (targets.has(formatCoordinates(point))) {
      return steps;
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

  throw new Error('Path not found!');
}

function getHeuristicDistance(grid: string[], robots: Coordinates[], shelterKeys: Set<string>): number {
  let maxDistance = 0;

  for (const robot of robots) {
    const distance = findShortestPath(grid, robot, shelterKeys);
    if (distance > maxDistance) {
      maxDistance = distance;
    }
  }

  return maxDistance;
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
      return subtotal + findShortestPath(grid, robot, new Set([formatCoordinates(shelters[robotIdx])]));
    }, 0);
    return accum * minInstructions;
  }, 1);
}

type Job = { priority: number; steps: number; robots: Coordinates[] };

function pushHeap(heap: Job[], job: Job) {
  heap.push(job);

  let index = heap.length - 1;
  while (index > 0) {
    const parentIndex = Math.floor((index - 1) / 2);
    if (heap[parentIndex].priority <= heap[index].priority) {
      break;
    }

    const temp = heap[parentIndex];
    heap[parentIndex] = heap[index];
    heap[index] = temp;
    index = parentIndex;
  }
}

function popHeap(heap: Job[]): Job | undefined {
  if (heap.length === 0) {
    return undefined;
  }

  const top = heap[0];
  const last = heap.pop();

  if (heap.length > 0 && last) {
    heap[0] = last;
    let index = 0;
    while (true) {
      const leftIndex = index * 2 + 1;
      const rightIndex = index * 2 + 2;
      let smallestIndex = index;

      if (leftIndex < heap.length && heap[leftIndex].priority < heap[smallestIndex].priority) {
        smallestIndex = leftIndex;
      }

      if (rightIndex < heap.length && heap[rightIndex].priority < heap[smallestIndex].priority) {
        smallestIndex = rightIndex;
      }

      if (smallestIndex === index) {
        break;
      }

      const temp = heap[index];
      heap[index] = heap[smallestIndex];
      heap[smallestIndex] = temp;
      index = smallestIndex;
    }
  }

  return top;
}

function part2(input: string[]) {
  // A* search over the whole robot state.
  // Instead of part 1 where robots receive instructions independently, they now receive instructions together.
  // Each move shifts every robot in the same direction; if a robot hits a wall or edge, it stays put.
  // g = steps so far, h = max shortest distance from any robot to the nearest shelter, priority = g + h.
  // First state where every robot is on a shelter is the answer for that region.
  const regions = parseRegions(input);

  return regions.reduce((result, region) => {
    const { grid, robots, shelters } = region;
    const shelterKeys = new Set(shelters.map(formatCoordinates));
    const heap: Job[] = [];
    const visitedStates = new Map<string, number>();

    visitedStates.set(formatState(robots), 0);
    pushHeap(heap, {
      priority: getHeuristicDistance(grid, robots, shelterKeys),
      steps: 0,
      robots,
    });

    let minSteps = -1;

    while (heap.length > 0) {
      const current = popHeap(heap);
      if (!current) {
        break;
      }

      const { steps, robots: currentRobots } = current;
      const allOnShelter = currentRobots.every((robot) => shelterKeys.has(formatCoordinates(robot)));
      if (allOnShelter) {
        minSteps = steps;
        break;
      }

      const moves: Array<(point: Coordinates) => Coordinates> = [
        (point) => ({ x: point.x + 1, y: point.y }),
        (point) => ({ x: point.x - 1, y: point.y }),
        (point) => ({ x: point.x, y: point.y + 1 }),
        (point) => ({ x: point.x, y: point.y - 1 }),
      ];

      for (const move of moves) {
        const nextRobots = currentRobots.map((robot) => {
          const nextPoint = move(robot);
          const outboundX = nextPoint.x < 0 || nextPoint.x >= grid.length;
          const outboundY = nextPoint.y < 0 || nextPoint.y >= grid[0].length;
          if (outboundX || outboundY || grid[nextPoint.x][nextPoint.y] === '#') {
            return robot;
          }

          return nextPoint;
        });

        const nextSteps = steps + 1;
        const nextState = formatState(nextRobots);
        const visitedSteps = visitedStates.get(nextState);
        if (visitedSteps !== undefined && visitedSteps <= nextSteps) {
          continue;
        }

        visitedStates.set(nextState, nextSteps);
        pushHeap(heap, {
          priority: nextSteps + getHeuristicDistance(grid, nextRobots, shelterKeys),
          steps: nextSteps,
          robots: nextRobots,
        });
      }
    }

    if (minSteps < 0) {
      throw new Error('No path found!');
    }

    return result * minSteps;
  }, 1);
}

function go(): void {
  timing('task', () => {
    const input = timing('parse-input', () => toLines('./input.txt'));

    timing('part 1', () => console.log('PART 1: ', part1(input)));

    timing('part 2', () => console.log('PART 2: ', part2(input)));
  });
}

go();
