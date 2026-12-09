use std::collections::HashMap;
use std::time::Instant;

const ORDER: &str = "roygbv";

fn step(from: &str, to: &str) -> usize {
    let from_idx = ORDER.find(from);
    let to_idx = ORDER.find(to);
    if from_idx.is_none() || to_idx.is_none() {
        return 0;
    }

    let distance = (to_idx.unwrap() + ORDER.len() - from_idx.unwrap()) % ORDER.len();
    if distance == 0 {
        ORDER.len()
    } else {
        distance
    }
}

fn part1(input: &str) -> i32 {
    // Start at the 'r' waypoint, how far does the program take?
    let mut current_waypoint = "r";
    let mut distance = 0;
    for instruction in input.split("").filter(|s| !s.is_empty()) {
        distance += step(current_waypoint, instruction) as i32;
        current_waypoint = instruction;
    }
    distance
}

fn part2(input: &str) -> i32 {
    // Rearrange the program so that it will go the longest distance.
    // Do it greedy: arrange the instructions in descending step distance from 'r'.
    let mut counts = HashMap::new();
    for char in input.split("").filter(|s| !s.is_empty()) {
        *counts.entry(char).or_insert(0) += 1;
    }

    let mut instruction = String::new();
    for char in "rvbgyo".split("").filter(|s| !s.is_empty()) {
        instruction.push_str(&char.repeat(*counts.get(char).unwrap_or(&0) as usize));
    }
    part1(&instruction)
}

fn part2_math(input: &str) -> i32 {
    // Sort by descending distance from 'r' (r,v,b,g,y,o): every step costs 6,
    // except a total shortfall of 6 - d, where d is the distance from 'r' to the
    // closest other char present (d = 6 if only 'r's, so no shortfall).
    let mut closest = ORDER.len();
    for character in input.chars() {
        if let Some(distance) = ORDER.find(character) {
            if distance > 0 && distance < closest {
                closest = distance;
            }
        }
    }
    (6 * input.chars().count() - (ORDER.len() - closest)) as i32
}

fn main() {
    let start = Instant::now();

    let parse_start = Instant::now();
    let lines = aoc_cli::parse_input::lines("./input.txt");
    println!("parse-input: {:?}", parse_start.elapsed());

    let p1_start = Instant::now();
    let p1 = part1(&lines[0]);
    println!("PART 1: {p1}");
    println!("part 1: {:?}", p1_start.elapsed());

    let p2_start = Instant::now();
    let p2 = part2(&lines[0]);
    println!("PART 2: {p2}");
    println!("part 2: {:?}", p2_start.elapsed());

    let p2_math_start = Instant::now();
    let p2_math = part2_math(&lines[0]);
    println!("PART 2 math: {p2_math}");
    println!("part 2 math: {:?}", p2_math_start.elapsed());

    println!("task: {:?}", start.elapsed());
}
