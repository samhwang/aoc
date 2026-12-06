use std::time::Instant;

struct Coordinates {
    x: i32,
    y: i32,
}

fn build_map(input: &[String]) -> Vec<Coordinates> {
    let mut coordinates_map = Vec::new();
    for (line_index, line) in input.iter().enumerate() {
        for (char_index, ch) in line.chars().enumerate() {
            if ch == '.' {
                continue;
            }
            coordinates_map.push(Coordinates {
                x: char_index as i32,
                y: line_index as i32,
            });
        }
    }
    coordinates_map
}

fn has_point(map: &Vec<Coordinates>, point: &Coordinates) -> bool {
    map.iter()
        .any(|tree| tree.x == point.x && tree.y == point.y)
}

// given the starting point, it can form a valid square if the remaining 3 corners can be found within the map.
fn is_valid_square(map: &Vec<Coordinates>, point: &Coordinates, size: i32) -> bool {
    let has_bottom_left = has_point(
        map,
        &Coordinates {
            x: point.x,
            y: point.y + size,
        },
    );
    let has_top_right = has_point(
        map,
        &Coordinates {
            x: point.x + size,
            y: point.y,
        },
    );
    let has_bottom_right = has_point(
        map,
        &Coordinates {
            x: point.x + size,
            y: point.y + size,
        },
    );
    has_bottom_left && has_top_right && has_bottom_right
}

// Count how many squares can be formed within the input parameter.
fn part1(map: &Vec<Coordinates>, max: i32) -> i32 {
    let mut num_squares = 0;
    map.into_iter().for_each(|point| {
        for i in 1..(max - point.x)  {
            if is_valid_square(map, point, i) {
                num_squares += 1;
            }
        }
    });
    num_squares
}

fn get_corner_from_vector(point: &Coordinates, vector: &Coordinates) -> &Coordinates {
    return &Coordinates {
        x: point.x + vector.x,
        y: point.y + vector.y,
    };
}

// With 2 points and an edge, try to turn it 90 degrees to see if it can find the other 2 corners in the map
// to form a square.
fn is_valid_square_including_rotated(map: &Vec<Coordinates>) -> bool {
    false
}

fn part2(map: &Vec<Coordinates>) -> i32 {
    0
}

fn main() {
    let start = Instant::now();

    let parse_start = Instant::now();
    let lines = aoc_cli::parse_input::lines("./input.txt");
    println!("parse-input: {:?}", parse_start.elapsed());

    let build_map_start = Instant::now();
    let coordinates_map = build_map(&lines);
    println!("build-map: {:?}", build_map_start.elapsed());

    let p1_start = Instant::now();
    let p1 = part1(&coordinates_map, lines.len() as i32);
    println!("PART 1: {p1}");
    println!("part 1: {:?}", p1_start.elapsed());

    let p2_start = Instant::now();
    let p2 = part2(&coordinates_map);
    println!("PART 2: {p2}");
    println!("part 2: {:?}", p2_start.elapsed());

    println!("task: {:?}", start.elapsed());
}
