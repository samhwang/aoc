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

fn has_point(map: &[Coordinates], point: &Coordinates) -> bool {
    map.iter()
        .any(|tree| tree.x == point.x && tree.y == point.y)
}

// given the starting point, it can form a valid square if the remaining 3 corners can be found within the map.
fn is_valid_square(map: &[Coordinates], point: &Coordinates, size: i32) -> bool {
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
fn part1(map: &[Coordinates], max: i32) -> i32 {
    let mut num_squares = 0;
    map.iter().for_each(|point| {
        for i in 1..(max - point.x) {
            if is_valid_square(map, point, i) {
                num_squares += 1;
            }
        }
    });
    num_squares
}

fn get_corner_from_vector(point: &Coordinates, vector: &Coordinates) -> Coordinates {
    Coordinates {
        x: point.x + vector.x,
        y: point.y + vector.y,
    }
}

// With 2 points and an edge, try to turn it 90 degrees to see if it can find the other 2 corners in the map
// to form a square.
fn is_valid_square_including_rotated(
    map: &[Coordinates],
    point1: &Coordinates,
    point2: &Coordinates,
) -> bool {
    let first_edge_vector = Coordinates {
        x: point2.x - point1.x,
        y: point2.y - point1.y,
    };
    let rotated_edge_vector = Coordinates {
        x: -first_edge_vector.y,
        y: first_edge_vector.x,
    };

    let corner_next_to_first_point = get_corner_from_vector(point1, &rotated_edge_vector);
    let corner_next_to_second_point = get_corner_from_vector(point2, &rotated_edge_vector);

    has_point(map, &corner_next_to_first_point) && has_point(map, &corner_next_to_second_point)
}

fn part2(map: &[Coordinates]) -> i32 {
    let mut num_squares = 0;
    for index1 in 0..map.len() {
        for index2 in (index1 + 1)..map.len() {
            let point1 = &map[index1];
            let point2 = &map[index2];
            if is_valid_square_including_rotated(map, point1, point2) {
                num_squares += 1
            }
        }
    }
    num_squares / 2
}

fn main() {
    aoc_cli::timing::timing("task", || {
        let lines =
            aoc_cli::timing::timing("parse-input", || aoc_cli::parse_input::lines("./input.txt"));

        let coordinates_map = aoc_cli::timing::timing("build-map", || build_map(&lines));

        aoc_cli::timing::timing("part 1", || {
            println!("PART 1: {}", part1(&coordinates_map, lines.len() as i32))
        });

        aoc_cli::timing::timing("part 2", || println!("PART 2: {}", part2(&coordinates_map)));
    });
}
