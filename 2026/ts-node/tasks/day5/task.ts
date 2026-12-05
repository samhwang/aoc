import { toLines } from '../../lib/parse-input';

function getButtons(input: string): string[] {
  const matches = input.matchAll(/(oct|bksp|\d+->\d+|[*/]\d+|\d+)/g);
  return [...matches].map((m) => m[0]);
}

function apply(currentValue: string, button: string): string {
  if (button === 'oct') {
    return Number.parseInt(currentValue, 10).toString(8);
  }

  if (button === 'bksp') {
    if (currentValue.length === 1) {
      return '0';
    }

    return currentValue.slice(0, -1);
  }

  if (button.includes('->')) {
    const [from, to] = button.split('->');
    return currentValue.replaceAll(from, to);
  }

  const currentNumber = Number.parseInt(currentValue, 10);

  if (button.includes('*')) {
    const numberText = button.slice(1);
    const product = currentNumber * Number.parseInt(numberText, 10);
    return product.toString();
  }

  if (button.includes('/')) {
    const numberText = button.slice(1);
    const quotient = Math.floor(currentNumber / Number.parseInt(numberText, 10));
    return quotient.toString();
  }

  // Should only be numbers now
  if (currentValue === '0') {
    return button;
  }

  return `${currentValue}${button}`;
}

function safeApply(currentValue: string, button: string): string {
  // Discard the value if it goes over 4 digits
  const newValue = apply(currentValue, button);
  return newValue.length <= 4 ? newValue : currentValue;
}

function sum(set: Set<number>): number {
  let sum = 0;
  for (const value of set.values()) {
    sum += value;
  }
  return sum;
}

function part1(buttons: string[]): number {
  // Brute forcing, run a 3 level nested loop
  // then capture the results in a Set then add them up.
  const results = new Set<number>();
  const numButtons = buttons.length;
  const START = '0';
  for (let a = 0; a < numButtons; a++) {
    const step1 = apply(START, buttons[a]);
    for (let b = 0; b < numButtons; b++) {
      const step2 = apply(step1, buttons[b]);
      for (let c = 0; c < numButtons; c++) {
        const step3 = apply(step2, buttons[c]);
        const result = Number.parseInt(step3, 10);
        results.add(result);
      }
    }
  }

  return sum(results);
}

function part2(buttons: string[]): number {
  // Keep trying every button on every seen value until nothing new appears.
  // Values longer than 4 chars are discarded.
  const results = new Set<number>([0]);
  const queue = [0];
  for (let i = 0; i < queue.length; i++) {
    const value = queue[i];
    for (const button of buttons) {
      const next = safeApply(value.toString(), button);
      const nextValue = Number.parseInt(next, 10);
      if (!results.has(nextValue)) {
        results.add(nextValue);
        queue.push(nextValue);
      }
    }
  }

  return sum(results);
}

function go(): void {
  console.time('task');

  console.time('parse-input');
  const input = toLines('./input.txt');
  console.timeEnd('parse-input');

  const buttons = getButtons(input[0]);

  console.time('part 1');
  const res1 = part1(buttons);
  console.log('PART 1: ', res1);
  console.timeEnd('part 1');

  console.time('part 2');
  const res2 = part2(buttons);
  console.log('PART 2: ', res2);
  console.timeEnd('part 2');

  console.timeEnd('task');
}

go();
