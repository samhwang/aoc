import { init, type Arith } from 'z3-solver'; // SHAME!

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

async function part2(input: string[]): Promise<string> {
  // Had to bust out good ol' z3, so I'm not too proud of this.
  // z3 can also be used to solve part 1, but I really don't want to use external deps
  // unless I have to... Anyhow, let's move on.
  //
  // Part 2 looks for X, but the only instruction for it is another point is ".... from X",
  // there's no "X is..." so we'll need to work out the whole map to find X. The tricky part is there
  // are duplicate and decoy instructions in the input, so it's not that straightforward,
  // but it will form the necessary constraints to pin down where X is.
  // Strategy is to dump all instructions into z3. z3 goes brrrr
  // Every instruction can be translated to a linear equation in (x, y).
  // - "at" => NAME = (x, y)
  // - "from" => NAME - REF = (offsetx, offsety)
  // - "between" => 2 * NAME - A - B = (0, 0)
  const { Context } = await init();

  // Real, not Int: "between" can land on .5, and truncating every step would
  // drift the final answer.
  const context = new Context('main');
  const { Solver, Real } = context;
  const solver = new Solver();
  const two = Real.val(2);
  const points = new Map<string, { x: Arith<'main'>; y: Arith<'main'> }>();

  // Similar to getting regular coordinates, but this get out the `Arith`-ed version of it to input into Z3
  const point = (name: string) => {
    let coordinates = points.get(name);
    if (!coordinates) {
      coordinates = { x: Real.const(`${name}_x`), y: Real.const(`${name}_y`) };
      points.set(name, coordinates);
    }
    return coordinates;
  };

  for (const line of input) {
    const name = line.match(/^([A-Z]+) is/)![1];
    const { x, y } = point(name);

    if (line.includes('between')) {
      // 2 * NAME = A + B, kept linear instead of dividing by 2 now.
      const [first, second] = extractBothEnds(line);
      const firstPoint = point(first);
      const secondPoint = point(second);
      solver.add(context.Eq(x.mul(two), firstPoint.x.add(secondPoint.x)));
      solver.add(context.Eq(y.mul(two), firstPoint.y.add(secondPoint.y)));
    } else if (line.includes('from')) {
      // NAME = REF + offset
      const { x: offsetX, y: offsetY, from: reference } = extractVector(line);
      const referencePoint = point(reference);
      solver.add(context.Eq(x, referencePoint.x.add(Real.val(offsetX))));
      solver.add(context.Eq(y, referencePoint.y.add(Real.val(offsetY))));
    } else {
      // NAME = absolute coordinates
      const { x: absoluteX, y: absoluteY } = extractCoordinates(line);
      solver.add(context.Eq(x, Real.val(absoluteX)));
      solver.add(context.Eq(y, Real.val(absoluteY)));
    }
  }

  // One model or bust. Conflicting duplicate lines would come back unsat.
  const status = await solver.check();
  if (status !== 'sat') {
    throw new Error(`Not even Z3 can save you now: ${status}`);
  }

  const model = solver.model();
  const target = point('X');
  // X has to be a whole number; a fractional model means we solved the wrong thing.
  const toInteger = (expr: Arith): number => {
    const value = model.eval(expr, true);
    if (!context.isRealVal(value)) {
      throw new Error('Expected a real value');
    }
    const { numerator, denominator } = value.value();
    if (numerator % denominator !== 0n) {
      throw new Error('Expected an integer');
    }
    return Number(numerator / denominator);
  };

  return formatCoordinates({ x: toInteger(target.x), y: toInteger(target.y) });
}

async function go(): Promise<void> {
  console.time('task');

  console.time('parse-input');
  const input = toLines('./input.txt');
  console.timeEnd('parse-input');

  console.time('part 1');
  const res1 = part1(input);
  console.log('PART 1: ', res1);
  console.timeEnd('part 1');

  console.time('part 2');
  const res2 = await part2(input);
  console.log('PART 2: ', res2);
  console.timeEnd('part 2');

  console.timeEnd('task');
}

await go();
