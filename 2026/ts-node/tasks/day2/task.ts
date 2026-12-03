import { toLines } from '../../lib/parse-input';

type Waypoint = 'r' | 'o' | 'y' | 'g' | 'b' | 'v';

// The crude way:
// Build out a map to go from 1 letter to the next 6, roygbv, including itself (i.e. an r has to know where the next r is)
const STEP_MAP: Record<Waypoint, Record<Waypoint, number>> = {
  r: {
    r: 6,
    o: 1,
    y: 2,
    g: 3,
    b: 4,
    v: 5,
  },
  o: {
    r: 5,
    o: 6,
    y: 1,
    g: 2,
    b: 3,
    v: 4,
  },
  y: {
    r: 4,
    o: 5,
    y: 6,
    g: 1,
    b: 2,
    v: 3,
  },
  g: {
    r: 3,
    o: 4,
    y: 5,
    g: 6,
    b: 1,
    v: 2,
  },
  b: {
    r: 2,
    o: 3,
    y: 4,
    g: 5,
    b: 6,
    v: 1,
  },
  v: {
    r: 1,
    o: 2,
    y: 3,
    g: 4,
    b: 5,
    v: 6,
  },
};

function part1(input: string) {
  // Start at the 'r' waypoint, how far does the program take?
  let currentWaypoint: Waypoint = 'r';
  const distance = (input.split('') as Waypoint[]).reduce((accum, instruction) => {
    const steps = STEP_MAP[currentWaypoint][instruction];
    currentWaypoint = instruction;
    return accum + steps;
  }, 0);
  return distance;
}

function part2(input: string) {
  // Rearrange the program so that it will go the longest distance.
  // Do it greedy: Arrange the instruction in a way that the next char will always go to the max distance.
  // e.g. if at 'r' then try to arrange for next 'r' (for 6 steps), then 'v' (for 5 steps), then counting down
  const waypointCount: { waypoint: Waypoint; count: number }[] = [];
  for (const char of input) {
    const charWp = char as Waypoint;
    const currentRecord = waypointCount.find((r) => r.waypoint === charWp);
    if (!currentRecord) {
      waypointCount.push({ waypoint: charWp, count: 1 });
    } else {
      currentRecord.count += 1;
    }
  }
  const instruction = (['r', 'v', 'b', 'g', 'y', 'o'] as Waypoint[]).reduce((accum, wp) => {
    const record = waypointCount.find((x) => x.waypoint === wp);
    if (!record) {
      return accum;
    }
    return `${accum}${wp.repeat(record.count)}`;
  }, '' as string);
  return part1(instruction);
}

function go(): void {
  console.time('task');

  console.time('parse-input');
  const input = toLines('./input.txt');
  console.timeEnd('parse-input');

  console.time('part 1');
  const res1 = part1(input[0]);
  console.log('PART 1: ', res1);
  console.timeEnd('part 1');

  console.time('part 2');
  const res2 = part2(input[0]);
  console.log('PART 2: ', res2);
  console.timeEnd('part 2');

  console.timeEnd('task');
}

go();
