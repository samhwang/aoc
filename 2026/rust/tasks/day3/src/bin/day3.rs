use std::time::Instant;

struct Coordinates {
    x: i32,
    y: i32,
}

fn build_map(input: &[String]) -> &[Coordinates] {
    let mut coordinates_map: &[Coordinates] = &[];
    for line in input.iter() {
    }
    &[]
}

fn has_point(map: &[Coordinates], point: Coordinates) -> bool {
    map.iter()
        .any(|tree| tree.x == point.x && tree.y == point.y)
}

fn is_valid_square(map: &[Coordinates], point: Coordinates, size: i32) -> bool {
    let has_bottom_left = has_point(
        map,
        Coordinates {
            x: point.x,
            y: point.y + size,
        },
    );
    let has_top_right = has_point(
        map,
        Coordinates {
            x: point.x + size,
            y: point.y,
        },
    );
    let has_bottom_right = has_point(
        map,
        Coordinates {
            x: point.x + size,
            y: point.y + size,
        },
    );
    has_bottom_left && has_top_right && has_bottom_right
}

fn part1(_lines: &[String]) -> i32 {
    0
}

fn get_corner_from_vector(point: Coordinates, vector: Coordinates) -> Coordinates {
    return Coordinates {
        x: point.x + vector.x,
        y: point.y + vector.y,
    };
}

fn part2(_lines: &[String]) -> i32 {
    0
}

fn main() {
    let start = Instant::now();

    let parse_start = Instant::now();
    let lines = aoc_cli::parse_input::lines("./input.txt");
    println!("parse-input: {:?}", parse_start.elapsed());

    let p1_start = Instant::now();
    let p1 = part1(&lines);
    println!("PART 1: {p1}");
    println!("part 1: {:?}", p1_start.elapsed());

    let p2_start = Instant::now();
    let p2 = part2(&lines);
    println!("PART 2: {p2}");
    println!("part 2: {:?}", p2_start.elapsed());

    println!("task: {:?}", start.elapsed());
}
