use std::collections::HashMap;
use std::time::Instant;

fn build_occurence_map(lines: &[String]) -> HashMap<&String, i32> {
    let mut counts = HashMap::new();
    for id in lines {
        *counts.entry(id).or_insert(0) += 1;
    }
    counts
}

fn part1(_occurence_map: &HashMap<&String, i32>) -> i32 {
    0
}

fn part2(_occurence_map: &HashMap<&String, i32>) -> i32 {
    0
}

fn main() {
    let start = Instant::now();

    let parse_start = Instant::now();
    let lines = aoc_cli::parse_input::lines("./input.txt");
    println!("parse-input: {:?}", parse_start.elapsed());

    let build_occurence_map_start = Instant::now();
    let occurrence_map = build_occurence_map(&lines);
    println!(
        "build-occurrence-map: {:?}",
        build_occurence_map_start.elapsed()
    );

    let p1_start = Instant::now();
    let p1 = part1(&occurrence_map);
    println!("PART 1: {p1}");
    println!("part 1: {:?}", p1_start.elapsed());

    let p2_start = Instant::now();
    let p2 = part2(&occurrence_map);
    println!("PART 2: {p2}");
    println!("part 2: {:?}", p2_start.elapsed());

    println!("task: {:?}", start.elapsed());
}
