fn part1(_lines: &[String]) -> i32 {
    0
}

fn part2(_lines: &[String]) -> i32 {
    0
}

fn main() {
    aoc_cli::timing::timing("task", || {
        let lines =
            aoc_cli::timing::timing("parse-input", || aoc_cli::parse_input::lines("./input.txt"));

        aoc_cli::timing::timing("part 1", || println!("PART 1: {}", part1(&lines)));

        aoc_cli::timing::timing("part 2", || println!("PART 2: {}", part2(&lines)));
    });
}
