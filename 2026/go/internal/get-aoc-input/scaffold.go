package aocinput

import (
	"fmt"
	"os"
	"path/filepath"
)

const (
	taskFile = "main.go"
	taskGo   = `package main

import (
	"fmt"

	"aoc/internal/parse-input"
	"aoc/internal/timing"
)

func part1(lines []string) int {
	// TODO: implement
	return 0
}

func part2(lines []string) int {
	// TODO: implement
	return 0
}

func main() {
	timing.Timing("task", func() {
		var input []string
		timing.Timing("parse-input", func() {
			var err error
			input, err = parse.Lines("./input.txt")
			if err != nil {
				panic(err)
			}
		})

		timing.Timing("part 1", func() {
			fmt.Println("PART 1: ", part1(input))
		})

		timing.Timing("part 2", func() {
			fmt.Println("PART 2: ", part2(input))
		})
	})
}
`
	readmeGo = `[%[2]s](https://adventofcode.com/%[1]d/day/%[3]d "%[2]s")

` + "```shell\n" + `go run ./tasks/day%[3]d
` + "```\n"
)

type WriteTaskInput struct {
	OutputDir string
	Data      string
}

func WriteTask(in WriteTaskInput) error {
	return os.WriteFile(filepath.Join(in.OutputDir, "input.txt"), []byte(in.Data), 0o644)
}

type WriteTemplateInput struct {
	OutputDir string
	Year      int
	Day       int
	Title     string
}

func WriteTemplate(in WriteTemplateInput) error {
	if err := os.WriteFile(filepath.Join(in.OutputDir, "README.md"), fmt.Appendf(nil, readmeGo, in.Year, in.Title, in.Day), 0o644); err != nil {
		return err
	}
	return os.WriteFile(filepath.Join(in.OutputDir, taskFile), []byte(taskGo), 0o644)
}
