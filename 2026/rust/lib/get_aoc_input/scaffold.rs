use std::fs;

// Raw string so the generated file is written verbatim; escaped line
// continuations previously leaked tabs and mis-indented lines.
const SKELETON: &str = r#"fn part1(_lines: &[String]) -> i32 {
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
"#;

pub struct WriteTaskInput<'a> {
    pub output_dir: &'a str,
    pub data: &'a str,
}

pub fn write_task(input: WriteTaskInput) -> std::io::Result<()> {
    fs::write(format!("{}/input.txt", input.output_dir), input.data)
}

pub struct WriteTemplateInput<'a> {
    pub output_dir: &'a str,
    pub year: u32,
    pub day: u32,
    pub title: &'a str,
}

pub fn write_template(input: WriteTemplateInput) -> std::io::Result<()> {
    let WriteTemplateInput {
        output_dir,
        year,
        day,
        title,
    } = input;
    let url = format!("https://adventofcode.com/{year}/day/{day}");
    let readme =
        format!("[{title}]({url} \"{title}\")\n\n```shell\ncargo run --bin day{day}\n```\n");
    fs::write(format!("{output_dir}/README.md"), readme)?;

    fs::create_dir_all(format!("{output_dir}/src/bin"))?;
    fs::write(format!("{output_dir}/src/bin/day{day}.rs"), SKELETON)
}

pub fn register_bin(day: u32) -> std::io::Result<()> {
    let entry =
        format!("\n[[bin]]\nname = \"day{day}\"\npath = \"tasks/day{day}/src/bin/day{day}.rs\"\n");
    fs::OpenOptions::new()
        .append(true)
        .open("Cargo.toml")
        .and_then(|mut f| std::io::Write::write_all(&mut f, entry.as_bytes()))
}
