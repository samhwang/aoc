package main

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
