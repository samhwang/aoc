import { toLines } from '../../lib/parse-input';
import { timing } from '../../lib/timing';

function part1(_input: string[]) {}

function part2(_input: string[]) {}

function go(): void {
  timing('task', () => {
    const input = timing('parse-input', () => toLines('./input.txt'));

    timing('part 1', () => console.log('PART 1: ', part1(input)));

    timing('part 2', () => console.log('PART 2: ', part2(input)));
  });
}

go();
