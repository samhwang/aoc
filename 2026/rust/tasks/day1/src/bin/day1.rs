use std::collections::HashMap;
use std::time::Instant;

fn build_occurence_map(lines: &[String]) -> HashMap<&String, i32> {
    let mut counts = HashMap::new();
    for id in lines {
        *counts.entry(id).or_insert(0) += 1;
    }
    counts
}

fn calculate(counts: &HashMap<&String, i32>, descending: bool) -> i32 {
    let mut ids: Vec<&String> = counts.keys().copied().collect();
    ids.sort_by(|x, y| {
        let by_count = (counts.get(y).unwrap_or(&0)) - (counts.get(x).unwrap_or(&0));
        let compare_result = if descending { by_count } else { -by_count };
        compare_result.cmp(&0).then_with(|| x.cmp(y))
    });
    ids.iter()
        .take(3)
        .map(|id| id.parse::<i32>().unwrap())
        .product()
}

fn part1(occurence_map: &HashMap<&String, i32>) -> i32 {
    // Identify the 3 most common IDs in the list, then multiply them together.
    calculate(occurence_map, true)
}

fn part2(occurence_map: &HashMap<&String, i32>) -> i32 {
    // Identify the 3 least common IDs in the list, then multiply them together.
    calculate(occurence_map, false)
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
