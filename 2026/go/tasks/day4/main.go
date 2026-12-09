package main

import (
	"fmt"
	"strings"

	"aoc/internal/parse-input"
	"aoc/internal/timing"
)

func part1(barcodes []string) int {
	// Find the shortest repeating pattern to replicate each line
	// For any '?' char, fill in with whatever color you can, as long
	// as it can be combined into a repeating pattern.
	totalInstructions := 0
	for _, line := range barcodes {
		for i := range len(line) {
			patternFound := true
			var pattern []rune
			for range i + 1 {
				pattern = append(pattern, 0)
			}
			for j := range len(line) {
				char := line[j]
				if char == '?' {
					continue
				}

				index := j % (i + 1)
				if pattern[index] == 0 {
					pattern[index] = rune(char)
				} else if pattern[index] != rune(char) {
					patternFound = false
					break
				}
			}
			if patternFound {
				totalInstructions += i + 1
				break
			}
		}
	}
	return totalInstructions
}

func part2(lines []string) int {
	oneLine := []string{strings.Join(lines, "")}
	return part1(oneLine)
}

func main() {
	timing.Timing("task", func() {
		var input []string
		var err error
		timing.Timing("parse-input", func() {
			input, err = parse.Lines("./input.txt")
		})
		if err != nil {
			panic(err)
		}

		timing.Timing("part 1", func() {
			fmt.Println("PART 1: ", part1(input))
		})

		timing.Timing("part 2", func() {
			fmt.Println("PART 2: ", part2(input))
		})
	})
}
