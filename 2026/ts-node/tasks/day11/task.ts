import { toLines } from '../../lib/parse-input';
import { timing } from '../../lib/timing';

type Operation = (acc: number) => number;
type Condition = (acc: number) => boolean;

// Parse the instructions the "proper way"
function parseInstruction(line: string): { operation: Operation; condition?: Condition } {
  const words = line.split(' ').filter((w) => !['acc', '='].includes(w));
  let condition: Condition | undefined;
  if (!words.includes('if')) {
    condition = undefined;
  } else {
    const symbol = words[3];
    const toCompare = Number.parseInt(words[4], 10);
    if (symbol === '<') {
      condition = (acc: number) => acc < toCompare;
    } else {
      condition = (acc: number) => acc > toCompare;
    }
  }

  let operation: Operation;
  const p1 = words[0];
  const p2 = words[1];
  if (p1 === '+') {
    // must be acc + X or acc + -x
    const p2Number = Number.parseInt(p2, 10);
    operation = (acc: number) => acc + p2Number;
  } else {
    // must be the X - acc
    const p1Number = Number.parseInt(p1, 10);
    operation = (acc: number) => p1Number - acc;
  }
  return {
    operation,
    condition,
  };
}

function runProgram(input: string[], x: number) {
  return input.reduce((acc, line) => {
    const { operation, condition } = parseInstruction(line);
    if (!condition || (condition && condition(acc))) {
      return operation(acc);
    }

    return acc;
  }, x);
}

function part1Proper(input: string[]) {
  // Quite simple. The whole program is like a function f(x), so calculate f(x)
  return runProgram(input, 2026);
}

/* oxlint-disable eslint/no-eval */
function part1Eval(input: string[]) {
  // One of those days with a risky eval trick lol
  return input.reduce((acc, line) => {
    const command = line.replace('acc =', '').split(' if ');
    if (command.length === 1) {
      return eval(command[0]);
    } else {
      if (eval(command[1])) {
        return eval(command[0]);
      } else {
        return acc;
      }
    }
  }, 2026);
}
/* oxlint-enable eslint/no-eval */

// Inclusive intervals
type Interval = { low: number; high: number };
type State = Interval[];

function intersect(a: Interval, b: Interval): Interval | undefined {
  const low = Math.max(a.low, b.low);
  const high = Math.min(a.high, b.high);
  if (low > high) {
    return;
  }
  return { low, high };
}

function merge(intervals: Interval[]): Interval[] {
  const sorted = intervals.toSorted((a, b) => a.low - b.low);
  const out: Interval[] = [];
  for (const interval of sorted) {
    const last = out[out.length - 1];
    if (!last || interval.low > last.high + 1) {
      out.push({ ...interval });
    } else {
      last.high = Math.max(last.high, interval.high);
    }
  }

  return out;
}

type OperationData = { kind: 'add'; k: number } | { kind: 'reflect'; m: number };
type ConditionData = { symbol: '<' | '>'; toCompare: number };

function parseInstructionData(line: string): { operation: OperationData; condition?: ConditionData } {
  const words = line.split(' ').filter((w) => !['acc', '='].includes(w));

  let condition: ConditionData | undefined;
  if (words.includes('if')) {
    const symbol = words[3] as '<' | '>';
    const toCompare = Number.parseInt(words[4], 10);
    condition = { symbol, toCompare };
  }

  const p1 = words[0];
  const p2 = words[1];
  let operation: OperationData;
  if (p1 === '+') {
    operation = { kind: 'add', k: Number.parseInt(p2, 10) };
  } else {
    operation = { kind: 'reflect', m: Number.parseInt(p1, 10) };
  }

  return { operation, condition };
}

function conditionRegion(condition: ConditionData): Interval {
  if (condition.symbol === '<') {
    return { low: Number.NEGATIVE_INFINITY, high: condition.toCompare - 1 };
  }

  return { low: condition.toCompare + 1, high: Number.POSITIVE_INFINITY };
}

function notConditionRegion(condition: ConditionData): Interval {
  if (condition.symbol === '<') {
    return { low: condition.toCompare, high: Number.POSITIVE_INFINITY };
  }

  return { low: Number.NEGATIVE_INFINITY, high: condition.toCompare };
}

function invertOperation(interval: Interval, operation: OperationData): Interval {
  if (operation.kind === 'add') {
    return {
      low: interval.low - operation.k,
      high: interval.high - operation.k,
    };
  }

  return { low: operation.m - interval.high, high: operation.m - interval.low };
}

function preimage(interval: Interval, parsed: { operation: OperationData; condition?: ConditionData }): Interval[] {
  const { operation, condition } = parsed;

  if (!condition) {
    return [invertOperation(interval, operation)];
  }

  const take = intersect(invertOperation(interval, operation), conditionRegion(condition));
  const skip = intersect(interval, notConditionRegion(condition));

  const result: Interval[] = [];
  if (take) {
    result.push(take);
  }
  if (skip) {
    result.push(skip);
  }
  return result;
}

function part2(input: string[]) {
  // The opposite of what part 1. Count all x so that f(x) = 2026.
  // x is an integer, can be negative.
  let state: State = [{ low: 2026, high: 2026 }];

  for (const line of [...input].reverse()) {
    const parsed = parseInstructionData(line);
    const next: Interval[] = [];
    for (const interval of state) {
      for (const previous of preimage(interval, parsed)) {
        next.push(previous);
      }
    }
    state = merge(next);
  }

  return state.reduce((sum, interval) => sum + (interval.high - interval.low + 1), 0);
}

function go(): void {
  timing('task', () => {
    const input = timing('parse-input', () => toLines('./input.txt'));

    timing('part 1 proper', () => console.log('PART 1 PROPER: ', part1Proper(input)));

    timing('part 1 eval', () => console.log('PART 1 EVAL: ', part1Eval(input)));

    timing('part 2', () => console.log('PART 2: ', part2(input)));
  });
}

go();
