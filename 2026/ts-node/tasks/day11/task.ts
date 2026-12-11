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

function part2(input: string[]) {
  // The opposite of what part 1. Count all x so that f(x) = 2026.
  // x is an integer, can be negative.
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
